import { useState } from 'react';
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

export function App() {
  const tableNumber = useTableNumber();
  const [activeBrand, setActiveBrand] = useState<BrandId>('addaholic-cafe');
  const [orderSheetOpen, setOrderSheetOpen] = useState(false);

  return (
    <MotionConfig reducedMotion="user">
      <CartProvider>
        <div className="min-h-dvh bg-[#141310] text-[#F5E7CE]">
          <IntroAnimation />

          <Header
            tableNumber={tableNumber}
            activeBrand={activeBrand}
            onSelectBrand={setActiveBrand}
          />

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

          <Footer />
        </div>
      </CartProvider>
    </MotionConfig>
  );
}

export default App;
