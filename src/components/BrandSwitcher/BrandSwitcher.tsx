import { motion } from 'motion/react';
import { Coffee, Croissant } from 'lucide-react';
import { BRANDS, type BrandId } from '../../data/categories';
import { BakeryDoodle, OriginalLogoImage } from '../BrandIllustrations';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

interface BrandSwitcherProps {
  activeBrand: BrandId;
  onSelectBrand: (brand: BrandId) => void;
  cafeCount: number;
  bakeryCount: number;
}

export function BrandSwitcher({
  activeBrand,
  onSelectBrand,
  cafeCount,
  bakeryCount,
}: BrandSwitcherProps) {
  const reducedMotion = usePrefersReducedMotion();

  const cards: {
    id: BrandId;
    countLabel: string;
    isCafe: boolean;
  }[] = [
    {
      id: 'addaholic-cafe',
      countLabel: `${cafeCount} items`,
      isCafe: true,
    },
    {
      id: 'bakeaholic-bakery',
      countLabel: `${bakeryCount} counter picks`,
      isCafe: false,
    },
  ];

  return (
    <section
      aria-label="Choose brand menu"
      className="mx-auto max-w-4xl px-3 pt-4 pb-2 sm:px-5"
    >
      <div className="mb-2 flex items-center justify-between">
        <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#D5C3A8]">
          Select Kitchen
        </span>
        <span
          className="text-sm font-semibold text-[#FFCC00]"
          style={{ fontFamily: 'var(--font-hand)' }}
        >
          Tap to switch menus
        </span>
      </div>

      <div
        role="tablist"
        aria-label="Brand menu sections"
        className="grid grid-cols-2 gap-2.5 sm:gap-3.5"
      >
        {cards.map(({ id, countLabel, isCafe }) => {
          const brand = BRANDS[id];
          const isActive = activeBrand === id;

          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`panel-${id}`}
              id={`tab-${id}`}
              onClick={() => onSelectBrand(id)}
              className={`group relative flex min-h-[88px] flex-col justify-between overflow-hidden rounded-sm border-2 p-3 text-left transition-colors duration-200 brutal-press focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFCC00] sm:p-4 ${
                isActive
                  ? 'border-[#FFCC00] bg-[#25211D] text-[#F5E7CE] brutal-shadow-gold'
                  : 'border-[#3D352B] bg-[#1C1915] text-[#D5C3A8] hover:border-[#985B32]'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId={reducedMotion ? undefined : 'active-brand-pill'}
                  transition={{ duration: 0.25, ease: 'easeOut' }}
                  className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-[#FFCC00]"
                  aria-hidden="true"
                />
              )}

              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span
                    className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.14em] ${
                      isActive ? 'text-[#FFCC00]' : 'text-[#985B32]'
                    }`}
                  >
                    {isCafe ? (
                      <Coffee className="h-3 w-3 shrink-0" aria-hidden="true" />
                    ) : (
                      <Croissant className="h-3 w-3 shrink-0" aria-hidden="true" />
                    )}
                    <span className="truncate">{brand.accentLabel}</span>
                  </span>

                  <h2
                    className={`mt-1 text-base leading-tight font-bold sm:text-xl ${
                      isActive ? 'text-[#F5E7CE]' : 'text-[#D5C3A8]'
                    }`}
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {brand.name}
                  </h2>
                </div>

                {/* Original logo for Café; lightweight vintage illustration fallback for Bakery */}
                {isCafe ? (
                  <span className="shrink-0 rounded-full bg-[#141310] p-0.5 ring-1 ring-[#FFCC00]/40">
                    <OriginalLogoImage className="h-9 w-9 sm:h-11 sm:w-11" priority />
                  </span>
                ) : (
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border ${
                      isActive
                        ? 'border-[#FFCC00]/50 bg-[#641321] text-[#FFCC00]'
                        : 'border-[#3D352B] bg-[#25211D] text-[#D5C3A8]'
                    } sm:h-11 sm:w-11`}
                  >
                    <BakeryDoodle className="h-7 w-7" />
                  </span>
                )}
              </div>

              <div className="mt-2 flex items-center justify-between gap-2 border-t border-[#3D352B]/80 pt-1.5 text-[11px]">
                <span className="truncate text-[#D5C3A8]">{countLabel}</span>
                <span
                  className={`shrink-0 font-bold uppercase tracking-wider ${
                    isActive ? 'text-[#FFCC00]' : 'text-[#D5C3A8]/60'
                  }`}
                >
                  {isActive ? 'Active' : 'Open'}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
