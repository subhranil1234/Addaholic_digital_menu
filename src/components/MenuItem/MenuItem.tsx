import { useId, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, Clock } from 'lucide-react';
import type { MenuItem as MenuItemType } from '../../data/menu';
import { DietaryMark } from '../BrandIllustrations';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

interface MenuItemProps {
  item: MenuItemType;
  index: number;
}

export function MenuItem({ item, index }: MenuItemProps) {
  const [expanded, setExpanded] = useState(false);
  const descId = useId();
  const reducedMotion = usePrefersReducedMotion();

  const hasMultipleVariants = Boolean(item.variants && item.variants.length > 1);
  const singleVariant =
    item.variants && item.variants.length === 1 ? item.variants[0] : null;
  const hasDescription = Boolean(item.description);

  return (
    <motion.article
      initial={reducedMotion ? false : { opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.22,
        delay: Math.min(index * 0.025, 0.14),
        ease: 'easeOut',
      }}
      className="group border-b border-[#3D352B]/80 py-3 last:border-b-0"
    >
      <div className="flex items-start justify-between gap-3">
        {/* Left: dietary indicator + name + badges */}
        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-2">
            <span className="mt-1 shrink-0">
              <DietaryMark type={item.dietaryType} />
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <h4 className="text-[15px] leading-snug font-semibold text-[#F5E7CE] sm:text-base">
                  {item.name}
                </h4>

                {singleVariant && (
                  <span className="text-xs font-medium text-[#D5C3A8]">
                    ({singleVariant.label})
                  </span>
                )}

                {item.preorder && (
                  <span className="inline-flex items-center gap-1 rounded-sm border border-[#B94E32] bg-[#641321]/70 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#FFCC00]">
                    <Clock className="h-2.5 w-2.5" aria-hidden="true" />
                    Preorder
                  </span>
                )}
              </div>

              {/* Variants row (e.g., Tea Small 50ml / Big 80ml) */}
              {hasMultipleVariants && item.variants && (
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {item.variants.map((variant) => (
                    <span
                      key={variant.id}
                      className="inline-flex items-center gap-1.5 rounded-sm border border-[#3D352B] bg-[#25211D] px-2 py-0.5 text-xs"
                    >
                      <span className="font-medium text-[#D5C3A8]">
                        {variant.label}
                        {variant.detail ? ` (${variant.detail})` : ''}
                      </span>
                      <span className="font-bold tabular-nums text-[#FFCC00]">
                        ₹{variant.price}
                      </span>
                    </span>
                  ))}
                </div>
              )}

              {/* Optional expandable description toggle */}
              {hasDescription && (
                <button
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={descId}
                  onClick={() => setExpanded((prev) => !prev)}
                  className="mt-1 inline-flex min-h-[32px] items-center gap-1 text-xs font-medium text-[#D5C3A8] underline decoration-[#3D352B] underline-offset-4 hover:text-[#FFCC00] focus-visible:outline-2 focus-visible:outline-[#FFCC00]"
                >
                  <span>{expanded ? 'Hide details' : 'Ingredients & notes'}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      expanded ? 'rotate-180 text-[#FFCC00]' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
              )}
            </div>
          </div>

          <AnimatePresence initial={false}>
            {hasDescription && expanded && (
              <motion.div
                id={descId}
                initial={reducedMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className="overflow-hidden"
              >
                <p className="mt-1.5 pl-6 text-xs leading-relaxed text-[#D5C3A8] sm:text-sm">
                  {item.description}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right: Immediately readable aligned price */}
        {!hasMultipleVariants && (
          <div className="shrink-0 pt-0.5 text-right">
            <span className="inline-block rounded-sm bg-[#25211D] px-2 py-0.5 text-sm font-bold tabular-nums text-[#FFCC00] ring-1 ring-[#3D352B] sm:text-base">
              ₹{item.price}
            </span>
          </div>
        )}
      </div>
    </motion.article>
  );
}
