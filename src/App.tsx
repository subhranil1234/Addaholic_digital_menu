import { useState } from 'react';
import { MotionConfig } from 'motion/react';
import type { BrandId } from './data/categories';
import { useTableNumber } from './hooks/useTableNumber';
import { IntroAnimation } from './components/IntroAnimation/IntroAnimation';
import { Header } from './components/Header/Header';
import { Footer } from './components/Footer/Footer';
import { MenuPage } from './pages/MenuPage';

export function App() {
  const tableNumber = useTableNumber();
  const [activeBrand, setActiveBrand] = useState<BrandId>('addaholic-cafe');

  return (
    <MotionConfig reducedMotion="user">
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

        <Footer />
      </div>
    </MotionConfig>
  );
}

export default App;
