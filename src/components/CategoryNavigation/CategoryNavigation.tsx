import { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import type { BrandId, CategoryMeta } from '../../data/categories';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

interface CategoryNavigationProps {
  categories: CategoryMeta[];
  activeCategoryId: string;
  onSelectCategory: (categoryId: string) => void;
  activeBrand: BrandId;
  onSelectBrand: (brand: BrandId) => void;
}

export function CategoryNavigation({
  categories,
  activeCategoryId,
  onSelectCategory,
  activeBrand,
  onSelectBrand,
}: CategoryNavigationProps) {
  const railRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const activeBtn = btnRefs.current[activeCategoryId];
    if (activeBtn && railRef.current) {
      activeBtn.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [activeCategoryId, reducedMotion]);

  if (categories.length === 0) return null;

  return (
    <div className="sticky top-[61px] z-30 border-y border-[#3D352B] bg-[#141310]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-4xl items-center gap-2 px-3 py-1.5 sm:px-5">
        {/* Compact accessible brand switcher while browsing */}
        <div
          className="flex shrink-0 items-center rounded-sm border border-[#3D352B] bg-[#25211D] p-0.5"
          role="group"
          aria-label="Quick brand switch"
        >
          <button
            type="button"
            onClick={() => onSelectBrand('addaholic-cafe')}
            className={`min-h-[34px] rounded-[2px] px-2 text-[11px] font-bold transition-colors focus-visible:outline-2 focus-visible:outline-[#FFCC00] ${
              activeBrand === 'addaholic-cafe'
                ? 'bg-[#FFCC00] text-[#141310]'
                : 'text-[#D5C3A8] hover:text-[#F5E7CE]'
            }`}
          >
            Café
          </button>
          <button
            type="button"
            onClick={() => onSelectBrand('bakeaholic-bakery')}
            className={`min-h-[34px] rounded-[2px] px-2 text-[11px] font-bold transition-colors focus-visible:outline-2 focus-visible:outline-[#FFCC00] ${
              activeBrand === 'bakeaholic-bakery'
                ? 'bg-[#FFCC00] text-[#141310]'
                : 'text-[#D5C3A8] hover:text-[#F5E7CE]'
            }`}
          >
            Bakery
          </button>
        </div>

        <span className="h-5 w-px shrink-0 bg-[#3D352B]" aria-hidden="true" />

        {/* Horizontal category rail */}
        <div
          ref={railRef}
          className="no-scrollbar flex flex-1 items-center gap-1 overflow-x-auto py-0.5"
          role="navigation"
          aria-label="Menu categories"
        >
          {categories.map((cat) => {
            const isActive = activeCategoryId === cat.id;
            return (
              <button
                key={cat.id}
                ref={(el) => {
                  btnRefs.current[cat.id] = el;
                }}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                className={`relative shrink-0 whitespace-nowrap px-2.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-[#FFCC00] sm:text-[13px] ${
                  isActive ? 'text-[#FFCC00]' : 'text-[#D5C3A8] hover:text-[#F5E7CE]'
                }`}
              >
                <span>{cat.name}</span>
                {isActive && (
                  <motion.svg
                    layoutId={reducedMotion ? undefined : 'cat-hand-underline'}
                    viewBox="0 0 100 8"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute right-1.5 bottom-0.5 left-1.5 h-1.5 w-[calc(100%-0.75rem)]"
                    aria-hidden="true"
                  >
                    <path
                      d="M1 5.5C28 2 72 6.5 99 3"
                      stroke="#FFCC00"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      fill="none"
                    />
                  </motion.svg>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
