import { ClipboardList } from 'lucide-react';
import { OriginalLogoImage } from '../BrandIllustrations';

interface FooterProps {
  onNavigate?: (path: string) => void;
  isCounterPage?: boolean;
}

export function Footer({ onNavigate, isCounterPage = false }: FooterProps) {
  return (
    <footer className="mt-12 border-t-2 border-[#3D352B] bg-[#1A1713] px-4 pt-8 pb-24 text-center">
      <div className="mx-auto flex max-w-4xl flex-col items-center gap-3">
        <div className="flex items-center gap-2.5">
          <OriginalLogoImage className="h-9 w-9" />
          <span className="h-5 w-px bg-[#3D352B]" aria-hidden="true" />
          <span
            className="text-xl font-bold text-[#FFCC00]"
            style={{ fontFamily: 'var(--font-hand)' }}
          >
            Good food. Great adda.
          </span>
        </div>

        <p className="rounded-sm border border-[#641321] bg-[#641321]/30 px-4 py-2 text-sm font-semibold text-[#F5E7CE]">
          Select items above to order directly from your table.
        </p>

        <p
          className="text-sm font-semibold tracking-wide text-[#D5C3A8]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Addaholic Café × Bakeaholic Bakery.
        </p>

        {onNavigate && (
          <a
            href={isCounterPage ? '/' : '/counter'}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(isCounterPage ? '/' : '/counter');
            }}
            className="mt-1 inline-flex min-h-[40px] items-center gap-1.5 rounded-sm border border-[#3D352B] px-3 py-1.5 text-xs font-medium text-[#D5C3A8] hover:border-[#FFCC00] hover:text-[#FFCC00]"
          >
            <ClipboardList className="h-3.5 w-3.5 text-[#FFCC00]" aria-hidden="true" />
            <span>{isCounterPage ? 'Customer Menu' : 'Counter Board'}</span>
          </a>
        )}
      </div>
    </footer>
  );
}
