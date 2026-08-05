import { createBrowserRouter, Navigate } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import Home from '../pages/Home';
import Shop from '../pages/Shop';
import ProductDetail from '../pages/ProductDetail';
import About from '../pages/About';
import Contact from '../pages/Contact';
import Lookbook from '../pages/Lookbook';
import Checkout from '../pages/Checkout';
import Wishlist from '../pages/Wishlist';
import CategoryPage from '../pages/CategoryPage';
import Login from '../pages/auth/Login';
import ForgotPassword from '../pages/auth/ForgotPassword';
import ResetPassword from '../pages/auth/ResetPassword';
import AccountLayout from '../pages/account/AccountLayout';
import AccountDashboard from '../pages/account/AccountDashboard';
import AccountProfile from '../pages/account/AccountProfile';
import AccountOrders from '../pages/account/AccountOrders';
import AccountWishlist from '../pages/account/AccountWishlist';
import AccountAddresses from '../pages/account/AccountAddresses';
import AccountPassword from '../pages/account/AccountPassword';
import AccountPayments from '../pages/account/AccountPayments';
import AccountCoupons from '../pages/account/AccountCoupons';
import AccountNotifications from '../pages/account/AccountNotifications';
import AccountSettings from '../pages/account/AccountSettings';
import RequireAdmin from '../components/RequireAdmin';
import AdminLayout from '../layouts/AdminLayout';
import AdminLogin from '../pages/admin/AdminLogin';
import AdminDashboard from '../pages/admin/AdminDashboard';
import AdminProducts from '../pages/admin/AdminProducts';
import AdminOrders from '../pages/admin/AdminOrders';
import AdminMessages from '../pages/admin/AdminMessages';
import AdminCustomers from '../pages/admin/AdminCustomers';
import AdminInventory from '../pages/admin/AdminInventory';
import AdminAnalytics from '../pages/admin/AdminAnalytics';
import AdminReviews from '../pages/admin/AdminReviews';
import AdminDiscounts from '../pages/admin/AdminDiscounts';
import AdminContent from '../pages/admin/AdminContent';
import AdminCollections from '../pages/admin/AdminCollections';
import AdminCategories from '../pages/admin/AdminCategories';
import AdminBrandAssets from '../pages/admin/AdminBrandAssets';
import AdminShipping from '../pages/admin/AdminShipping';
import AdminPayments from '../pages/admin/AdminPayments';
import AdminSettings from '../pages/admin/AdminSettings';
import AdminAccounts from '../pages/admin/AdminAccounts';
import AdminNotifications from '../pages/admin/AdminNotifications';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'shop', element: <Shop /> },
      { path: 'product/:id', element: <ProductDetail /> },
      { path: 'about', element: <About /> },
      { path: 'contact', element: <Contact /> },
      { path: 'lookbook', element: <Lookbook /> },
      { path: 'checkout', element: <Checkout /> },
      { path: 'wishlist', element: <Wishlist /> },
      { path: 'category/:slug', element: <CategoryPage /> },
    ],
  },
  { path: '/login',           element: <Login /> },
  { path: '/dashboard',       element: <Navigate to="/account" replace /> },
  { path: '*',               element: <Navigate to="/" replace /> },
  { path: '/register',        element: <Navigate to="/login" replace /> },
  { path: '/auth/callback',   element: <Navigate to="/login" replace /> },
  { path: '/forgot-password', element: <ForgotPassword /> },
  { path: '/reset-password',  element: <ResetPassword /> },
  {
    path: '/account',
    element: <AccountLayout />,
    children: [
      { index: true,               element: <AccountDashboard /> },
      { path: 'orders',            element: <AccountOrders /> },
      { path: 'wishlist',          element: <AccountWishlist /> },
      { path: 'addresses',         element: <AccountAddresses /> },
      { path: 'payments',          element: <AccountPayments /> },
      { path: 'coupons',           element: <AccountCoupons /> },
      { path: 'notifications',     element: <AccountNotifications /> },
      { path: 'profile',           element: <AccountProfile /> },
      { path: 'password',          element: <AccountPassword /> },
      { path: 'settings',          element: <AccountSettings /> },
    ],
  },
  { path: '/admin/login', element: <AdminLogin /> },
  {
    path: '/admin',
    element: <RequireAdmin />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          { index: true,                   element: <AdminDashboard /> },
          { path: 'products',              element: <AdminProducts /> },
          { path: 'orders',                element: <AdminOrders /> },
          { path: 'messages',              element: <AdminMessages /> },
          { path: 'customers',             element: <AdminCustomers /> },
          { path: 'inventory',             element: <AdminInventory /> },
          { path: 'analytics',             element: <AdminAnalytics /> },
          { path: 'reviews',               element: <AdminReviews /> },
          { path: 'discounts',             element: <AdminDiscounts /> },
          { path: 'content',               element: <AdminContent /> },
          { path: 'collections',           element: <AdminCollections /> },
          { path: 'categories',            element: <AdminCategories /> },
          { path: 'brand-assets',          element: <AdminBrandAssets /> },
          { path: 'shipping',              element: <AdminShipping /> },
          { path: 'payments',              element: <AdminPayments /> },
          { path: 'settings',              element: <AdminSettings /> },
          { path: 'accounts',              element: <AdminAccounts /> },
          { path: 'notifications',         element: <AdminNotifications /> },
        ],
      },
    ],
  },
]);
