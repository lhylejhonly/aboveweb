import { RouterProvider } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';
import { AuthModalProvider } from './context/AuthModalContext';
import { router } from './routes';

export default function App() {
  return (
    <AuthProvider>
      <AuthModalProvider>
        <CartProvider>
          <RouterProvider router={router} />
        </CartProvider>
      </AuthModalProvider>
    </AuthProvider>
  );
}
