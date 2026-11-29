import { AnimatePresence, motion } from 'motion/react';
import { ChevronRight, ShoppingBag } from 'lucide-react';
import { useCart } from '../../context/cartHelpers';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

interface OrderBarProps {
  onReviewOrder: () => void;
}

export function OrderBar({ onReviewOrder }: OrderBarProps) {
  const { totalCount, totalAmount } = useCart();
  const reducedMotion = usePrefersReducedMotion();

  return (
    <AnimatePresence>
      {totalCount > 0 && (
        <motion.div
          initial={reducedMotion ? false : { y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={reducedMotion ? { opacity: 0 } : { y: 80, opacity: 0 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          className="fixed inset-x-0 bottom-3 z-40 mx-auto max-w-xl px-3 pb-[env(safe-area-inset-bottom)]"
        >
          <button
            type="button"
            onClick={onReviewOrder}
            className="flex min-h-[54px] w-full items-center justify-between gap-3 rounded-sm border-2 border-[#641321] bg-[#FFCC00] px-4 py-2.5 text-left text-[#141310] brutal-shadow-burgundy brutal-press focus-visible:outline-2 focus-visible:outline-[#F5E7CE]"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-[#641321] text-[#FFCC00]">
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#641321]">
                  {totalCount} {totalCount === 1 ? 'Item' : 'Items'} Selected
                </p>
                <p className="text-base leading-tight font-extrabold tabular-nums text-[#141310]">
                  ₹{totalAmount}
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1 rounded-sm bg-[#641321] px-3.5 py-2 text-xs font-extrabold uppercase tracking-wider text-[#FFCC00]">
              Review Order
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
