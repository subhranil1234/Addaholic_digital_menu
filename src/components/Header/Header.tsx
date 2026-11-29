import { UtensilsCrossed } from 'lucide-react';
import type { BrandId } from '../../data/categories';
import { formatTableLabel } from '../../utils/tableParam';
import { OriginalLogoImage } from '../BrandIllustrations';

interface HeaderProps {
  tableNumber: string | null;
  activeBrand: BrandId;
  onSelectBrand: (brand: BrandId) => void;
}

export function Header({
  tableNumber,
  activeBrand,
  onSelectBrand,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#3D352B] bg-[#141310]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-3 py-2 sm:px-5">
        <a
          href={tableNumber ? `/?table=${encodeURIComponent(tableNumber)}` : '/'}
          className="group flex min-h-[44px] min-w-0 items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFCC00]"
          aria-label="Addaholic and Bakeaholic Living Menu Home"
        >
          <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FFCC00]/10 p-0.5 ring-1 ring-[#FFCC00]/45 transition-transform duration-150 group-hover:scale-105">
            <OriginalLogoImage className="h-9 w-9" priority />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span
                className="truncate text-base font-bold tracking-tight text-[#F5E7CE] sm:text-lg"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Addaholic
              </span>
              <span className="text-xs font-bold text-[#FFCC00]" aria-hidden="true">
                ×
              </span>
              <span
                className="truncate text-base font-semibold tracking-tight text-[#FFCC00] sm:text-lg"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Bakeaholic
              </span>
            </div>
            <p className="truncate text-[11px] font-medium tracking-wide text-[#D5C3A8]">
              The Living Menu
            </p>
          </div>
        </a>

        <nav className="flex shrink-0 items-center gap-1.5 sm:gap-2" aria-label="Primary navigation">
          {tableNumber && (
            <span
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-sm border border-[#FFCC00] bg-[#641321] px-2.5 py-1 text-xs font-bold tracking-wide text-[#FFCC00] brutal-shadow-dark"
              aria-label={`Seated at ${formatTableLabel(tableNumber)}`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#FFCC00]" aria-hidden="true" />
              {formatTableLabel(tableNumber)}
            </span>
          )}

          <button
            type="button"
            onClick={() =>
              onSelectBrand(
                activeBrand === 'addaholic-cafe' ? 'bakeaholic-bakery' : 'addaholic-cafe'
              )
            }
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-sm border border-[#3D352B] bg-[#25211D] px-3 py-1.5 text-xs font-semibold text-[#F5E7CE] hover:border-[#FFCC00] hover:text-[#FFCC00] brutal-press focus-visible:outline-2 focus-visible:outline-[#FFCC00]"
            title="Switch brand menu"
          >
            <UtensilsCrossed className="h-3.5 w-3.5 text-[#FFCC00]" aria-hidden="true" />
            <span>{activeBrand === 'addaholic-cafe' ? 'Bakery' : 'Café'}</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
