import { DietaryMark } from '../BrandIllustrations';
import type { DietaryType } from '../../data/menu';

export type DietaryFilterValue = 'all' | Exclude<DietaryType, 'unclassified'>;

interface DietaryFilterProps {
  value: DietaryFilterValue;
  onChange: (value: DietaryFilterValue) => void;
}

const OPTIONS: { value: DietaryFilterValue; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'veg', label: 'Veg' },
  { value: 'egg', label: 'Egg' },
  { value: 'non-veg', label: 'Non-Veg' },
];

export function DietaryFilter({ value, onChange }: DietaryFilterProps) {
  return (
    <div
      role="group"
      aria-label="Filter by dietary preference"
      className="flex flex-wrap items-center gap-1.5"
    >
      {OPTIONS.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-sm border px-2.5 py-1 text-xs font-semibold transition-colors brutal-press focus-visible:outline-2 focus-visible:outline-[#FFCC00] ${
              active
                ? 'border-[#FFCC00] bg-[#FFCC00] text-[#141310]'
                : 'border-[#3D352B] bg-[#25211D] text-[#D5C3A8] hover:border-[#985B32]'
            }`}
          >
            {opt.value !== 'all' && <DietaryMark type={opt.value} decorative />}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
