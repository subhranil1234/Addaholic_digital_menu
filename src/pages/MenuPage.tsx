import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUp, Croissant, SearchX, Sparkles } from 'lucide-react';
import {
  BRANDS,
  getCategoriesForBrand,
  type BrandId,
} from '../data/categories';
import {
  getItemCategoryForBrand,
  getItemsForBrand,
  type MenuItem,
} from '../data/menu';
import { EditorialHero } from '../components/EditorialHero/EditorialHero';
import { BrandSwitcher } from '../components/BrandSwitcher/BrandSwitcher';
import { CategoryNavigation } from '../components/CategoryNavigation/CategoryNavigation';
import { MenuSearch } from '../components/MenuSearch/MenuSearch';
import {
  DietaryFilter,
  type DietaryFilterValue,
} from '../components/DietaryFilter/DietaryFilter';
import { MenuSection } from '../components/MenuSection/MenuSection';
import { BakeryDoodle } from '../components/BrandIllustrations';
import { useScrollSpy } from '../hooks/useScrollSpy';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { useCart } from '../context/cartHelpers';

interface MenuPageProps {
  activeBrand: BrandId;
  onSelectBrand: (brand: BrandId) => void;
}

export function MenuPage({ activeBrand, onSelectBrand }: MenuPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [dietaryFilter, setDietaryFilter] = useState<DietaryFilterValue>('all');
  const [showBackToTop, setShowBackToTop] = useState(false);
  const reducedMotion = usePrefersReducedMotion();
  const { totalCount } = useCart();

  const cafeItems = useMemo(() => getItemsForBrand('addaholic-cafe'), []);
  const bakeryItems = useMemo(() => getItemsForBrand('bakeaholic-bakery'), []);

  const brandCategories = useMemo(
    () => getCategoriesForBrand(activeBrand),
    [activeBrand]
  );

  const brandItems = activeBrand === 'addaholic-cafe' ? cafeItems : bakeryItems;

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredByCategory = useMemo(() => {
    const grouped = new Map<string, MenuItem[]>();

    for (const cat of brandCategories) {
      grouped.set(cat.id, []);
    }

    for (const item of brandItems) {
      if (dietaryFilter !== 'all' && item.dietaryType !== dietaryFilter) {
        continue;
      }

      const catId = getItemCategoryForBrand(item, activeBrand);
      const catMeta = brandCategories.find((c) => c.id === catId);

      if (normalizedQuery) {
        const matchesName = item.name.toLowerCase().includes(normalizedQuery);
        const matchesDesc =
          item.description?.toLowerCase().includes(normalizedQuery) ?? false;
        const matchesCat =
          catMeta?.name.toLowerCase().includes(normalizedQuery) ?? false;
        const matchesPreorder =
          item.preorder && 'preorder'.includes(normalizedQuery);

        if (!matchesName && !matchesDesc && !matchesCat && !matchesPreorder) {
          continue;
        }
      }

      const bucket = grouped.get(catId);
      if (bucket) {
        bucket.push(item);
      }
    }

    return grouped;
  }, [activeBrand, brandCategories, brandItems, dietaryFilter, normalizedQuery]);

  const visibleCategories = useMemo(
    () =>
      brandCategories.filter(
        (cat) => (filteredByCategory.get(cat.id)?.length ?? 0) > 0
      ),
    [brandCategories, filteredByCategory]
  );

  const visibleCategoryIds = useMemo(
    () => visibleCategories.map((c) => c.id),
    [visibleCategories]
  );

  const activeCategoryId = useScrollSpy(visibleCategoryIds, 165);

  const totalMatches = useMemo(() => {
    let count = 0;
    for (const list of filteredByCategory.values()) {
      count += list.length;
    }
    return count;
  }, [filteredByCategory]);

  useEffect(() => {
    const onScroll = () => {
      setShowBackToTop(window.scrollY > 380);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleJumpCategory = (categoryId: string) => {
    const target = document.getElementById(`category-${categoryId}`);
    if (!target) return;
    target.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  const handleBrandSwitch = (brand: BrandId) => {
    if (brand === activeBrand) return;
    onSelectBrand(brand);
  };

  const resetFilters = () => {
    setSearchQuery('');
    setDietaryFilter('all');
  };

  return (
    <main id="main-menu" className="pb-6">
      <EditorialHero />

      <BrandSwitcher
        activeBrand={activeBrand}
        onSelectBrand={handleBrandSwitch}
        cafeCount={cafeItems.length}
        bakeryCount={bakeryItems.length}
      />

      {/* Search & Dietary Controls */}
      <section
        aria-label="Search and dietary filters"
        className="mx-auto max-w-4xl px-3 pt-2 pb-3 sm:px-5"
      >
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <MenuSearch
            query={searchQuery}
            onChange={setSearchQuery}
            placeholder={
              activeBrand === 'addaholic-cafe'
                ? 'Search chai, momo, pasta, pizza, burger...'
                : 'Search homemade cookies...'
            }
          />
          <DietaryFilter value={dietaryFilter} onChange={setDietaryFilter} />
        </div>
      </section>

      {/* Sticky Category Rail + Quick Brand Toggle */}
      <CategoryNavigation
        categories={visibleCategories}
        activeCategoryId={activeCategoryId}
        onSelectCategory={handleJumpCategory}
        activeBrand={activeBrand}
        onSelectBrand={handleBrandSwitch}
      />

      {/* Active Brand Menu Content with smooth crossfade */}
      <div className="mx-auto max-w-4xl px-3 pt-4 sm:px-5">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeBrand}
            id={`panel-${activeBrand}`}
            role="tabpanel"
            aria-labelledby={`tab-${activeBrand}`}
            initial={reducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="space-y-4"
          >
            {/* Editorial heading for Bakeaholic Bakery */}
            {activeBrand === 'bakeaholic-bakery' && (
              <div className="relative overflow-hidden rounded-sm border-2 border-[#641321] bg-gradient-to-br from-[#641321] to-[#3B0B14] p-4 text-[#F5E7CE] brutal-shadow-gold sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="inline-flex items-center gap-1 rounded-sm bg-[#FFCC00] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.15em] text-[#141310]">
                      <Croissant className="h-3 w-3" aria-hidden="true" />
                      {BRANDS['bakeaholic-bakery'].accentLabel}
                    </span>
                    <h2
                      className="mt-2 text-2xl font-bold text-[#FFCC00] sm:text-3xl"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      Bakeaholic Bakery
                    </h2>
                    <p className="mt-1 max-w-xl text-xs leading-relaxed text-[#F5E7CE]/90 sm:text-sm">
                      {BRANDS['bakeaholic-bakery'].description}
                    </p>
                  </div>
                  <BakeryDoodle className="h-12 w-12 shrink-0 text-[#FFCC00]/80 sm:h-14 sm:w-14" />
                </div>
              </div>
            )}

            {/* Category sections or empty state */}
            {totalMatches > 0 ? (
              <div className="space-y-4">
                {visibleCategories.map((cat) => (
                  <MenuSection
                    key={cat.id}
                    category={cat}
                    items={filteredByCategory.get(cat.id) ?? []}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-sm border border-[#3D352B] bg-[#1A1713] px-5 py-10 text-center">
                <SearchX
                  className="mx-auto h-9 w-9 text-[#FFCC00]"
                  aria-hidden="true"
                />
                <h3
                  className="mt-3 text-xl font-bold text-[#F5E7CE]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Nothing matched that search
                </h3>
                <p className="mt-1 text-sm text-[#D5C3A8]">
                  Try clearing your search or switching dietary filters.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-4 inline-flex min-h-[44px] items-center rounded-sm border-2 border-[#641321] bg-[#FFCC00] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#141310] brutal-shadow-burgundy brutal-press"
                >
                  Reset Search &amp; Filters
                </button>
              </div>
            )}

            {/* Tasteful Bakeaholic Counter Note (always shown on Bakery view) */}
            {activeBrand === 'bakeaholic-bakery' && (
              <div className="flex flex-col items-center justify-center gap-2 rounded-sm border border-dashed border-[#985B32] bg-[#25211D]/80 px-4 py-6 text-center">
                <Sparkles className="h-5 w-5 text-[#FFCC00]" aria-hidden="true" />
                <p
                  className="text-xl font-bold text-[#FFCC00] sm:text-2xl"
                  style={{ fontFamily: 'var(--font-hand)' }}
                >
                  Discover more freshly baked delights at our counter.
                </p>
                <p className="text-xs text-[#D5C3A8]">
                  Ask our staff about today&apos;s fresh oven batches.
                </p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Floating Back-to-Top button */}
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            type="button"
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
            transition={{ duration: 0.2 }}
            onClick={() =>
              window.scrollTo({
                top: 0,
                behavior: reducedMotion ? 'auto' : 'smooth',
              })
            }
            aria-label="Back to top"
            className={`fixed right-4 z-30 inline-flex h-11 w-11 items-center justify-center rounded-sm border-2 border-[#641321] bg-[#FFCC00] text-[#141310] brutal-shadow-burgundy brutal-press focus-visible:outline-2 focus-visible:outline-[#F5E7CE] ${
              totalCount > 0 ? 'bottom-20' : 'bottom-5'
            }`}
          >
            <ArrowUp className="h-5 w-5" aria-hidden="true" />
          </motion.button>
        )}
      </AnimatePresence>
    </main>
  );
}
