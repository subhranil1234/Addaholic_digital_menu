import { Clock, PlusCircle } from 'lucide-react';
import type { CategoryMeta } from '../../data/categories';
import type { MenuItem as MenuItemType } from '../../data/menu';
import { MenuItem } from '../MenuItem/MenuItem';

interface MenuSectionProps {
  category: CategoryMeta;
  items: MenuItemType[];
}

export function MenuSection({ category, items }: MenuSectionProps) {
  if (items.length === 0) return null;

  return (
    <section
      id={`category-${category.id}`}
      aria-labelledby={`heading-${category.id}`}
      className="scroll-mt-[122px] rounded-sm border border-[#3D352B] bg-[#1A1713] p-3.5 sm:p-5"
    >
      {/* Category Header */}
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-[#641321] pb-2.5">
        <div className="flex flex-wrap items-baseline gap-2">
          <h3
            id={`heading-${category.id}`}
            className="text-xl font-bold tracking-tight text-[#FFCC00] sm:text-2xl"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {category.name}
          </h3>

          {category.subtitle && (
            <span className="rounded-sm bg-[#25211D] px-2 py-0.5 text-[11px] font-semibold text-[#D5C3A8] ring-1 ring-[#3D352B]">
              {category.subtitle}
            </span>
          )}
        </div>

        {category.isPreorderSection && (
          <span className="inline-flex items-center gap-1 rounded-sm bg-[#641321] px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#FFCC00]">
            <Clock className="h-3 w-3" aria-hidden="true" />
            Preorder Only
          </span>
        )}
      </div>

      {category.note && (
        <p className="mt-2.5 rounded-sm border border-[#641321]/70 bg-[#641321]/20 px-3 py-1.5 text-xs text-[#F5E7CE]">
          {category.note}
        </p>
      )}

      {/* Compact editorial menu list */}
      <div className="mt-1 divide-y-0">
        {items.map((item, idx) => (
          <MenuItem key={item.id} item={item} index={idx} />
        ))}
      </div>

      {/* Category-specific add-ons */}
      {category.addOns && category.addOns.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-sm border border-dashed border-[#985B32] bg-[#25211D]/80 px-3 py-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F5E7CE]">
            <PlusCircle className="h-3.5 w-3.5 text-[#FFCC00]" aria-hidden="true" />
            <span>Category Add-on</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {category.addOns.map((addon) => (
              <span
                key={addon.id}
                className="text-xs font-semibold text-[#D5C3A8]"
              >
                {addon.name}{' '}
                <span className="font-bold tabular-nums text-[#FFCC00]">
                  — ₹{addon.price}
                </span>
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
