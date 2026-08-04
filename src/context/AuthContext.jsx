import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { supabase, isSupabaseConfigured, setRememberSession } from '../lib/supabaseClient';
import {
  sendVerificationCode as apiSendCode,
  verifyCode as apiVerifyCode,
} from '../services/verificationService';

const AuthContext = createContext(null);

function useAuthContext() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const lastUserIdRef = useRef(null);

  const fetchProfile = useCallback(async (uid) => {
    if (!isSupabaseConfigured || !uid) return null;
    const { data } = await supabase.from('profiles').select('*').eq('id', uid).single();
    return data ?? null;
  }, []);

  const ensureProfile = useCallback(async (authUser) => {
    if (!isSupabaseConfigured || !authUser) return null;

    const existing = await fetchProfile(authUser.id);
    if (existing) return existing;

    const firstName = authUser.user_metadata?.first_name ?? '';
    const lastName = authUser.user_metadata?.last_name ?? '';
    const fullName = authUser.user_metadata?.full_name ?? `${firstName} ${lastName}`.trim();

    const { data } = await supabase
      .from('profiles')
      .insert({
        id: authUser.id,
        full_name: fullName || authUser.email,
        phone: authUser.user_metadata?.phone ?? null,
        role: 'customer',
      })
      .select()
      .single();

    return data ?? null;
  }, [fetchProfile]);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      queueMicrotask(() => setLoading(false));
      return;
    }

    supabase.auth.getSession().then(async ({ data: { session } }) => {
      queueMicrotask(() => {
        setUser(session?.user ?? null);
      });

      const prof = session?.user ? await ensureProfile(session.user) : null;
      lastUserIdRef.current = session?.user?.id ?? null;
      queueMicrotask(() => {
        setProfile(prof);
        setLoading(false);
      });
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const newUser = session?.user ?? null;
      const newUserId = newUser?.id ?? null;

      queueMicrotask(() => {
        setUser(newUser);
      });

      // Only re-fetch profile if the user actually changed to avoid redundant calls
      if (newUserId !== lastUserIdRef.current) {
        lastUserIdRef.current = newUserId;
        const prof = newUser ? await ensureProfile(newUser) : null;
        queueMicrotask(() => setProfile(prof));
      }
    });

    return () => subscription.unsubscribe();
  }, [ensureProfile]);


  // â”€â”€ Sign up â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const signUp = async ({ email, password, firstName, lastName, phone }) => {
    const { data, error } = await supabase.auth.signUp({
      email, password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?next=/account`,
        data: {
          first_name: firstName,
          last_name: lastName,
          full_name: `${firstName} ${lastName}`.trim(),
          phone: phone ?? null,
        },
      },
    });
    if (error) throw error;
    if (data.session?.user) {
      await supabase.from('profiles').upsert({
        id: data.session.user.id,
        full_name: `${firstName} ${lastName}`.trim(),
        phone: phone ?? null,
        role: 'customer',
      });
    }
    return data;
  };

  const resendVerificationEmail = async (email) => {
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?next=/account`,
      },
    });
    if (error) throw error;
  };

  // â”€â”€ Sign in â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const signIn = async ({ email, password, remember = true }) => {
    setRememberSession(remember);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      if (/email not confirmed/i.test(error.message)) {
        throw new Error('Please verify your email before signing in. Check your inbox for the confirmation link.');
      }
      throw error;
    }
    return data;
  };

  // â”€â”€ Google OAuth â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const requestEmailCode = async (email) => {
    if (!isSupabaseConfigured) throw new Error('Authentication is not configured.');
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: true },
    });
    if (error) {
      const message = error.message || '';
      if (/rate limit|too many|too many requests|429|email rate limit/i.test(message)) {
        throw new Error('Too many email requests. Please wait a few minutes before requesting another code.');
      }
      throw error;
    }
  };

  const verifyEmailCode = async ({ email, token }) => {
    if (!isSupabaseConfigured) throw new Error('Authentication is not configured.');
    const { data, error } = await supabase.auth.verifyOtp({
      email,
      token,
      type: 'email',
    });
    if (error) throw error;
    return data;
  };

  // ── Custom Nodemailer verification ────────────────────────────────────────
  /**
   * Send a 6-digit code via Nodemailer (custom Express API).
   * Works independently of Supabase's email service.
   * @param {string} email
   * @param {string} [name]
   */
  const sendCustomVerificationCode = async (email, name) => {
    await apiSendCode({ email, name });
  };

  /**
   * Verify a code that was sent via Nodemailer.
   * On success, upsert the user into Supabase Auth so they get a session.
   * @param {{ email: string, code: string, firstName?: string, lastName?: string }} params
   */
  const verifyCustomCode = async ({ email, code, firstName, lastName }) => {
    // 1. Verify the code against our server
    await apiVerifyCode({ email, code });

    // 2. Try to sign in via Supabase (user may already exist)
    //    If the user exists and has a password-less account (OTP), this works.
    //    Otherwise, we attempt to create the user.
    const fullName = [firstName, lastName].filter(Boolean).join(' ').trim();

    // Attempt OTP sign-in (works if user was previously created via OTP)
    const { data: otpData, error: _otpError } = await supabase.auth.verifyOtp({
      email,
      token: code,
      type: 'email',
    }).catch(() => ({ data: null, error: new Error('otp_fallback') }));

    if (otpData?.session) {
      // Ensure profile exists
      if (fullName) {
        await supabase.from('profiles').upsert({
          id: otpData.user.id,
          full_name: fullName,
          role: 'customer',
        }, { onConflict: 'id' });
      }
      return otpData;
    }

    // Fallback: sign up the user with a random password
    const tempPassword = crypto.randomUUID();
    const { data, error } = await supabase.auth.signUp({
      email,
      password: tempPassword,
      options: {
        data: { full_name: fullName || email },
        emailRedirectTo: `${window.location.origin}/auth/callback?next=/account`,
      },
    });

    if (error) throw error;

    // Create profile
    if (data.user) {
      await supabase.from('profiles').upsert({
        id: data.user.id,
        full_name: fullName || email,
        role: 'customer',
      }, { onConflict: 'id' });
    }

    return data;
  };

  const signInWithGoogle = async (redirectPath = '/account') => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback?next=${redirectPath}` },
    });
    if (error) throw error;
  };

  // â”€â”€ Sign out â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null); setProfile(null);
    lastUserIdRef.current = null;
  };

  // â”€â”€ Forgot password â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const resetPasswordEmail = async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) throw error;
  };

  // â”€â”€ Update password â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const updatePassword = async (newPassword) => {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw error;
  };

  // â”€â”€ Update profile â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const updateProfile = async (updates) => {
    if (!user) throw new Error('Not authenticated');
    const { data, error } = await supabase
      .from('profiles').update(updates).eq('id', user.id).select().single();
    if (error) throw error;
    setProfile(data);
    return data;
  };

  const isAdmin    = profile?.role === 'admin';
  const isLoggedIn = Boolean(user);

  return (
<AuthContext.Provider value={{
      user, profile, loading, isAdmin, isLoggedIn,
      signUp, signIn, requestEmailCode, verifyEmailCode, signInWithGoogle, signOut,
      resendVerificationEmail, resetPasswordEmail, updatePassword, updateProfile,
      sendCustomVerificationCode, verifyCustomCode,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  return useAuthContext();
};
