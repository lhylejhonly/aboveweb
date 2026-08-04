import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import CartDrawer from '../components/CartDrawer';
import AuthGateModal from '../components/AuthGateModal';
import BackToTop from '../components/BackToTop';
import ScrollProgress from '../components/ScrollProgress';
import PageTransition from '../components/PageTransition';

export default function MainLayout() {
  return (
    <>
      <ScrollProgress />
      <Navbar />
      <main>
        <PageTransition>
          <Outlet />
        </PageTransition>
      </main>
      <Footer />
      <CartDrawer />
      <AuthGateModal />
      <BackToTop />
    </>
  );
}
