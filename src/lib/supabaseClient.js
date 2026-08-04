import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

// "Remember me" support: when off, the session is written to sessionStorage
// (cleared when the browser closes) instead of localStorage. Toggle before
// calling signInWithPassword — see AuthContext.signIn.
let rememberSession = true;
export function setRememberSession(remember) {
  rememberSession = remember;
}

const rememberableStorage = {
  getItem: (key) => localStorage.getItem(key) ?? sessionStorage.getItem(key),
  setItem: (key, value) => {
    (rememberSession ? localStorage : sessionStorage).setItem(key, value);
    if (!rememberSession) localStorage.removeItem(key);
    else sessionStorage.removeItem(key);
  },
  removeItem: (key) => {
    localStorage.removeItem(key);
    sessionStorage.removeItem(key);
  },
};

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: { storage: rememberableStorage },
    })
  : null;
