import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthModal } from '../context/AuthModalContext';

export default function AuthGateModal() {
  const { modal, returnPath, closeModal } = useAuthModal();
  const navigate = useNavigate();

  useEffect(() => {
    if (!modal) return;
    closeModal();
    navigate('/login', { state: { from: returnPath || '/account' } });
  }, [modal, returnPath, closeModal, navigate]);

  return null;
}