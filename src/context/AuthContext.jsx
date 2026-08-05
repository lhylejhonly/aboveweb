import { createContext, useContext, useEffect, useState } from 'react';
import {
  registerAccount as apiRegister,
  loginAccount as apiLogin,
  verifyCodeAndGetToken as apiVerifyCode,
  fetchMe as apiFetchMe,
  logoutAccount as apiLogout,
} from '../services/authService';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';

const AuthContext = createContext(null);

const TOKEN_KEY = 'above_auth_token';
const REMEMBER_KEY = 'above_remember';

function useAuthContext() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

function readStoredToken(remember) {
  const storage = remember ? localStorage : sessionStorage;
  return storage.getItem(TOKEN_KEY);
}

function storeToken(token, remember) {
  const storage = remember ? localStorage : sessionStorage;
  storage.setItem(TOKEN_KEY, token);
  if (!remember) localStorage.removeItem(TOKEN_KEY);
  else sessionStorage.removeItem(TOKEN_KEY);
  localStorage.setItem(REMEMBER_KEY, String(remember));
}

function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REMEMBER_KEY);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session on mount
  useEffect(() => {
    const remembered = localStorage.getItem(REMEMBER_KEY) !== 'false';
    const storedToken = readStoredToken(remembered);
    if (!storedToken) {
      setLoading(false);
      return;
    }

    setToken(storedToken);
    apiFetchMe(storedToken)
      .then((data) => {
        setUser(data.user);
        setProfile(data.user);
      })
      .catch(() => {
        clearToken();
        setToken(null);
        setUser(null);
        setProfile(null);
      })
      .finally(() => setLoading(false));
  }, []);

  /**
   * Register a new account.
   */
  const signUp = async ({ email, password, firstName, lastName, phone }) => {
    const data = await apiRegister({ email, password, firstName, lastName, phone });
    return data;
  };

  /**
   * Login with email + password (sends a verification code).
   */
  const signIn = async ({ email, password, remember = true }) => {
    const data = await apiLogin({ email, password });
    // Store remember preference for the code step
    localStorage.setItem(REMEMBER_KEY, String(remember));
    return data;
  };

  /**
   * Verify a code and complete sign-in/registration.
   */
  const verifyCode = async ({ email, code }) => {
    const data = await apiVerifyCode({ email, code });
    const remembered = localStorage.getItem(REMEMBER_KEY) !== 'false';
    storeToken(data.token, remembered);
    setToken(data.token);
    setUser(data.user);
    setProfile(data.user);
    return data;
  };

  /**
   * Sign out — clear JWT and Supabase session.
   */
  const signOut = async () => {
    if (token) {
      try {
        await apiLogout(token);
      } catch {
        /* ignore */
      }
    }
    clearToken();
    setToken(null);
    setUser(null);
    setProfile(null);
    if (isSupabaseConfigured) {
      await supabase.auth.signOut().catch(() => {});
    }
  };

  /**
   * Update profile (local + Supabase for data consistency).
   */
  const updateProfile = async (updates) => {
    if (!user) throw new Error('Not authenticated');
    const nextUser = { ...user, ...updates };
    setUser(nextUser);
    setProfile(nextUser);
    // Also update Supabase profile for data-layer consistency
    if (isSupabaseConfigured && user.id) {
      await supabase
        .from('profiles')
        .upsert(
          {
            id: user.id,
            full_name: updates.fullName ?? updates.full_name ?? user.fullName,
            phone: updates.phone ?? user.phone,
          },
          { onConflict: 'id' }
        )
        .catch(() => {});
    }
    return nextUser;
  };

  const isAdmin = profile?.role === 'admin';
  const isLoggedIn = Boolean(user);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        isAdmin,
        isLoggedIn,
        signUp,
        signIn,
        verifyCode,
        signOut,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useAuthContext();
