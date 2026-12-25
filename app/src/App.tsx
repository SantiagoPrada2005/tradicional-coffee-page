import { useEffect, lazy, Suspense } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import ColdHubHero from './features/home/components/ColdHubHero'
import SocialLocationHub from './features/home/components/SocialLocationHub'
import LocalSeoSection from './features/home/components/LocalSeoSection'
import { LandingAccordionItem } from './features/menu/components/interactive-image-accordion'
import MobileOrderFloatingCta from './features/home/components/MobileOrderFloatingCta'
import { initMetaPixel, trackPageView } from './lib/metaPixel'
import { captureAttribution, trackAnalyticsPageView } from './lib/analytics'
import { useRouteSeo } from './seo/useRouteSeo'

// Code-splitting por ruta: el home no descarga la lógica del menú, pedido ni guías.
const MenuPage = lazy(() => import('./features/menu/components/MenuPage'));
const OrderPage = lazy(() => import('./features/order/components/OrderPage'));
const GuidesIndexPage = lazy(() => import('./features/guides/components/GuidesIndexPage'));
const GuideDetailPage = lazy(() => import('./features/guides/components/GuideDetailPage'));
const AdminDashboard = lazy(() => import('./features/admin/pages/AdminDashboard'));

const RouteFallback = () => <div className="min-h-screen bg-[#1C110C]" aria-busy="true" />;

/** Espera a que el elemento exista (las rutas lazy montan de forma asíncrona). */
const scrollToHash = (id: string, attemptsLeft = 20) => {
  const element = document.getElementById(id);
  if (element) {
    element.scrollIntoView({ behavior: 'smooth' });
  } else if (attemptsLeft > 0) {
    window.setTimeout(() => scrollToHash(id, attemptsLeft - 1), 100);
  }
};

function App() {
  const location = useLocation();
  useRouteSeo(location.pathname);

  useEffect(() => {
    initMetaPixel();
  }, []);

  useEffect(() => {
    captureAttribution();
    trackPageView();
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (location.pathname.startsWith('/admin')) return;
    trackAnalyticsPageView(location.pathname);
  }, [location.pathname]);

  useEffect(() => {
    if (location.pathname === '/order') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    if (location.hash) {
      scrollToHash(decodeURIComponent(location.hash.slice(1)));
    } else if (location.pathname === '/' && window.scrollY > 0) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [location]);

  return (
    <div className="flex flex-col w-full min-h-screen">
      <Routes>
        <Route path="/" element={
          <>
            <section id="hero" className="w-full">
              <ColdHubHero />
            </section>
            <section id="accordion" className="w-full defer-section">
              <LandingAccordionItem />
            </section>
            <div className="defer-section">
              <LocalSeoSection />
            </div>
            <section id="social" className="w-full defer-section">
              <SocialLocationHub />
            </section>
            <MobileOrderFloatingCta />
          </>
        } />
        <Route path="/menu" element={<Suspense fallback={<RouteFallback />}><MenuPage /></Suspense>} />
        <Route path="/order" element={<Suspense fallback={<RouteFallback />}><OrderPage /></Suspense>} />
        <Route path="/guias" element={<Suspense fallback={<RouteFallback />}><GuidesIndexPage /></Suspense>} />
        <Route path="/guias/:slug" element={<Suspense fallback={<RouteFallback />}><GuideDetailPage /></Suspense>} />
        <Route
          path="/admin"
          element={
            <Suspense
              fallback={
                <div className="min-h-screen bg-[#170E08] flex items-center justify-center text-[#E2C38F] font-mono text-xs">
                  Cargando Tradicional Admin...
                </div>
              }
            >
              <AdminDashboard />
            </Suspense>
          }
        />
      </Routes>
    </div>
  )
}

export default App
