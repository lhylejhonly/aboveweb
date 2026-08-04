import { createContext, useContext, useState } from 'react';

const AuthModalContext = createContext(null);

function useAuthModalContext() {
  const ctx = useContext(AuthModalContext);
  if (!ctx) throw new Error('useAuthModal must be used inside AuthModalProvider');
  return ctx;
}

export function AuthModalProvider({ children }) {
  const [modal, setModal] = useState(null); // null | 'login' | 'register' | 'auth-gate'
  const [returnPath, setReturnPath] = useState(null);

  const openLogin    = (ret) => { setReturnPath(ret ?? null); setModal('login'); };
  const openRegister = (ret) => { setReturnPath(ret ?? null); setModal('register'); };
  const openAuthGate = (ret) => { setReturnPath(ret ?? null); setModal('auth-gate'); };
  const closeModal   = ()    => setModal(null);

  return (
    <AuthModalContext.Provider value={{ modal, returnPath, openLogin, openRegister, openAuthGate, closeModal }}>
      {children}
    </AuthModalContext.Provider>
  );
}

export const useAuthModal = () => {
  return useAuthModalContext();
};
