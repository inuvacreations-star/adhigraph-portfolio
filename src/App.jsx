import { Suspense, lazy, useEffect } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import { Loading } from './components/States';
import { SettingsProvider } from './lib/settings';
import Home from './pages/Home';
import Portfolio from './pages/Portfolio';
import CategoryGallery from './pages/CategoryGallery';
import AlbumDetails from './pages/AlbumDetails';
import Films from './pages/Films';
import About from './pages/About';
import Contact from './pages/Contact';
import NotFound from './pages/NotFound';

// The admin area is code-split so visitors never download it.
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function PublicLayout() {
  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <Navbar />
      <main id="main"><Outlet /></main>
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <SettingsProvider>
      <ScrollToTop />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/portfolio" element={<Portfolio />} />
          <Route path="/portfolio/:slug" element={<CategoryGallery />} />
          <Route path="/album/:slug" element={<AlbumDetails />} />
          <Route path="/films" element={<Films />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="/admin/login" element={<Navigate to="/admin" replace />} />
        <Route path="/admin/*" element={<Suspense fallback={<Loading />}><AdminDashboard /></Suspense>} />
      </Routes>
    </SettingsProvider>
  );
}
