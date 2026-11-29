import type { DietaryType } from '../data/menu';

interface DietaryMarkProps {
  type: DietaryType;
  showLabel?: boolean;
  decorative?: boolean;
}

/**
 * Standard Indian FSSAI-inspired dietary indicator.
 * Unclassified items intentionally render no dietary badge so ingredients are never guessed.
 */
export function DietaryMark({
  type,
  showLabel = false,
  decorative = false,
}: DietaryMarkProps) {
  if (type === 'unclassified') return null;

  if (type === 'veg') {
    return (
      <span
        className="inline-flex items-center gap-1.5 shrink-0"
        title={decorative ? undefined : 'Vegetarian'}
        aria-label={decorative ? undefined : 'Vegetarian'}
        aria-hidden={decorative || undefined}
      >
        <span className="inline-flex h-4 w-4 items-center justify-center rounded-[2px] border-[1.5px] border-[#4ADE80] bg-[#141310]">
          <span className="h-2 w-2 rounded-full bg-[#4ADE80]" />
        </span>
        {showLabel && (
          <span className="text-[11px] font-medium uppercase tracking-wider text-[#86EFAC]">
            Veg
          </span>
        )}
      </span>
    );
  }

  if (type === 'egg') {
    return (
      <span
        className="inline-flex items-center gap-1.5 shrink-0"
        title={decorative ? undefined : 'Contains Egg'}
        aria-label={decorative ? undefined : 'Contains Egg'}
        aria-hidden={decorative || undefined}
      >
        <span className="inline-flex h-4 w-4 items-center justify-center rounded-[2px] border-[1.5px] border-[#FACC15] bg-[#141310]">
          <span className="h-2 w-2 rounded-full bg-[#FACC15]" />
        </span>
        {showLabel && (
          <span className="text-[11px] font-medium uppercase tracking-wider text-[#FDE047]">
            Egg
          </span>
        )}
      </span>
    );
  }

  return (
    <span
      className="inline-flex items-center gap-1.5 shrink-0"
      title={decorative ? undefined : 'Non-Vegetarian'}
      aria-label={decorative ? undefined : 'Non-Vegetarian'}
      aria-hidden={decorative || undefined}
    >
      <span className="inline-flex h-4 w-4 items-center justify-center rounded-[2px] border-[1.5px] border-[#F87171] bg-[#141310]">
        <svg viewBox="0 0 10 10" className="h-2.5 w-2.5 fill-[#F87171]" aria-hidden="true">
          <polygon points="5,1.5 9,8.5 1,8.5" />
        </svg>
      </span>
      {showLabel && (
        <span className="text-[11px] font-medium uppercase tracking-wider text-[#FCA5A5]">
          Non-Veg
        </span>
      )}
    </span>
  );
}

export function ChaiSteamSvg({
  className = 'w-12 h-8',
  stroke = '#641321',
}: {
  className?: string;
  stroke?: string;
}) {
  return (
    <svg
      viewBox="0 0 64 40"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M18 34C14 27 23 22 18 14C15 9 19 4 22 2"
        stroke={stroke}
        strokeWidth="2.2"
        strokeLinecap="round"
        className="animate-steam-1"
      />
      <path
        d="M33 35C29 27 38 20 33 12C30 7 34 3 37 1"
        stroke={stroke}
        strokeWidth="2.2"
        strokeLinecap="round"
        className="animate-steam-2"
      />
      <path
        d="M47 33C44 26 51 21 47 14C44 9 47 5 50 3"
        stroke={stroke}
        strokeWidth="1.9"
        strokeLinecap="round"
        className="animate-steam-1"
      />
    </svg>
  );
}

export function KulhadDoodle({ className = 'w-10 h-10' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <path
        d="M13 18H35L31.5 39C31.2 40.7 29.7 42 28 42H20C18.3 42 16.8 40.7 16.5 39L13 18Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M11 18C11 16.3 12.3 15 14 15H34C35.7 15 37 16.3 37 18"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path d="M16 25H32" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 3" />
      <path
        d="M19 11C18 8.5 21 7 20 4.5M25 11C24 8.5 27 7 26 4.5M31 11C30 8.5 33 7 32 4.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function BakeryDoodle({ className = 'w-10 h-10' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <circle cx="24" cy="24" r="14" stroke="currentColor" strokeWidth="2" />
      <circle cx="19" cy="20" r="1.8" fill="currentColor" />
      <circle cx="28" cy="18" r="1.6" fill="currentColor" />
      <circle cx="23" cy="26" r="2" fill="currentColor" />
      <circle cx="30" cy="27" r="1.5" fill="currentColor" />
      <circle cx="18" cy="30" r="1.4" fill="currentColor" />
      <path
        d="M7 14L11 10M37 38L41 34M38 10L41 13"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function OriginalLogoImage({
  className = 'h-10 w-10',
  priority = false,
}: {
  className?: string;
  priority?: boolean;
}) {
  return (
    <img
      src="/assets/addaholic-logo.png"
      alt="Addaholic Cafe original logo"
      className={`object-contain select-none ${className}`}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
    />
  );
}
