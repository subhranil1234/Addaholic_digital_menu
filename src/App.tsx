import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import type { BrandId } from './data/categories';
import { useTableNumber } from './hooks/useTableNumber';
import { CartProvider } from './context/CartContext';
import { IntroAnimation } from './components/IntroAnimation/IntroAnimation';
import { Header } from './components/Header/Header';
import { Footer } from './components/Footer/Footer';
import { OrderBar } from './components/OrderBar/OrderBar';
import { OrderSheet } from './components/OrderSheet/OrderSheet';
import { MenuPage } from './pages/MenuPage';

const LazyCounterPage = lazy(() =>
  import('./pages/CounterPage').then((m) => ({ default: m.CounterPage }))
);

function getCurrentPath(): string {
  if (typeof window === 'undefined') return '/';
  return window.location.pathname || '/';
}

export function App() {
  const tableNumber = useTableNumber();
  const [activeBrand, setActiveBrand] = useState<BrandId>('addaholic-cafe');
  const [pathname, setPathname] = useState<string>(getCurrentPath);
  const [orderSheetOpen, setOrderSheetOpen] = useState(false);

  useEffect(() => {
    const onPopState = () => {
      setPathname(getCurrentPath());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((target: string) => {
    if (typeof window === 'undefined') return;
    window.history.pushState({}, '', target);
    setPathname(getCurrentPath());
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const isCounterPage = pathname === '/counter';

  return (
    <MotionConfig reducedMotion="user">
      <CartProvider>
        <div className="min-h-dvh bg-[#141310] text-[#F5E7CE]">
          <IntroAnimation disabled={isCounterPage} />

          <Header
            tableNumber={tableNumber}
            activeBrand={activeBrand}
            onSelectBrand={setActiveBrand}
          />

          {isCounterPage ? (
            <Suspense
              fallback={
                <div className="mx-auto max-w-4xl px-4 py-12 text-center text-sm text-[#D5C3A8]">
                  Loading Counter Board...
                </div>
              }
            >
              <LazyCounterPage onBackToMenu={() => navigate('/')} />
            </Suspense>
          ) : (
            <>
              <MenuPage
                activeBrand={activeBrand}
                onSelectBrand={setActiveBrand}
              />
              <OrderBar onReviewOrder={() => setOrderSheetOpen(true)} />
              <OrderSheet
                open={orderSheetOpen}
                initialTable={tableNumber}
                onClose={() => setOrderSheetOpen(false)}
              />
            </>
          )}

          <Footer onNavigate={navigate} isCounterPage={isCounterPage} />
        </div>
      </CartProvider>
    </MotionConfig>
  );
}

export default App;
