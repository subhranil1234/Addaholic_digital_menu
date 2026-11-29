import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChaiSteamSvg, KulhadDoodle, OriginalLogoImage } from '../BrandIllustrations';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

const SESSION_KEY = 'addaholic_adda_stamp_seen_v1';

interface IntroAnimationProps {
  disabled?: boolean;
  onComplete?: () => void;
}

export function IntroAnimation({ disabled = false, onComplete }: IntroAnimationProps) {
  const reducedMotion = usePrefersReducedMotion();

  const [visible, setVisible] = useState<boolean>(() => {
    if (disabled || typeof window === 'undefined') return false;
    if (
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return false;
    }
    try {
      return window.sessionStorage.getItem(SESSION_KEY) !== '1';
    } catch {
      return true;
    }
  });

  const [stage, setStage] = useState<'stamp' | 'curtain'>('stamp');

  const dismiss = useCallback(() => {
    try {
      window.sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // Ignore storage failures in restricted contexts
    }
    setVisible(false);
    onComplete?.();
  }, [onComplete]);

  const shouldShow = visible && !disabled && !reducedMotion;

  useEffect(() => {
    if (!shouldShow) return;

    const curtainTimer = window.setTimeout(() => {
      setStage('curtain');
    }, 4320);

    const endTimer = window.setTimeout(() => {
      dismiss();
    }, 4720);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismiss();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(curtainTimer);
      window.clearTimeout(endTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [shouldShow, dismiss]);

  return (
    <AnimatePresence>
      {shouldShow && (
        <motion.div
          role="dialog"
          aria-modal="false"
          aria-label="Addaholic brand welcome"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 overflow-hidden select-none"
        >
          {/* Skip mechanism — pinned outside the moving curtain so it never shifts under a tap */}
          <button
            type="button"
            onClick={dismiss}
            className="absolute top-4 right-4 z-20 min-h-[44px] min-w-[44px] rounded-sm border-2 border-[#641321] bg-[#FFCC00] px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-[#641321] brutal-shadow-burgundy brutal-press focus-visible:outline-2 focus-visible:outline-[#141310]"
          >
            Skip
          </button>

          {/* Golden-yellow base background (0–4320ms), sliding upward in curtain stage (4320–4720ms) */}
          <motion.div
            initial={{ y: '0%' }}
            animate={stage === 'curtain' ? { y: '-100%' } : { y: '0%' }}
            transition={{ duration: 0.4, ease: [0.65, 0, 0.35, 1] }}
            className="relative flex h-full w-full flex-col items-center justify-center bg-[#FFCC00] px-6 text-[#641321]"
          >
            {/* Burgundy secondary curtain edge */}
            <motion.div
              initial={{ scaleY: 0 }}
              animate={stage === 'curtain' ? { scaleY: 1 } : { scaleY: 0 }}
              transition={{ duration: 0.26, ease: 'easeOut' }}
              style={{ originY: 1 }}
              className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-[#641321]"
              aria-hidden="true"
            />

            {/* Burgundy decorative editorial frame */}
            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ delay: 0.75, duration: 0.55, ease: 'easeOut' }}
              className="mb-4 flex w-56 items-center justify-center gap-2 sm:w-64"
              aria-hidden="true"
            >
              <span className="h-[2px] flex-1 bg-[#641321]" />
              <KulhadDoodle className="h-5 w-5 text-[#641321]" />
              <span className="h-[2px] flex-1 bg-[#641321]" />
            </motion.div>

            {/* Delicate animated chai steam */}
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7, duration: 0.5 }}
              className="-mb-2"
            >
              <ChaiSteamSvg className="h-8 w-14" stroke="#641321" />
            </motion.div>

            {/* Tactile stamp impression of original Addaholic logo */}
            <div className="relative flex items-center justify-center">
              <motion.div
                initial={{ scale: 0.72, opacity: 0.75 }}
                animate={{ scale: 1.32, opacity: 0 }}
                transition={{ delay: 0.28, duration: 0.85, ease: 'easeOut' }}
                className="pointer-events-none absolute h-36 w-36 rounded-full border-2 border-[#641321] sm:h-44 sm:w-44"
                aria-hidden="true"
              />
              <motion.div
                initial={{ scale: 0.78, opacity: 0.55 }}
                animate={{ scale: 1.46, opacity: 0 }}
                transition={{ delay: 0.55, duration: 1.05, ease: 'easeOut' }}
                className="pointer-events-none absolute h-36 w-36 rounded-full border border-[#641321] sm:h-44 sm:w-44"
                aria-hidden="true"
              />

              <motion.div
                initial={{ scale: 1.4, rotate: -9, opacity: 0 }}
                animate={{ scale: [1.4, 0.94, 1], rotate: [-9, 2, 0], opacity: 1 }}
                transition={{
                  duration: 0.72,
                  times: [0, 0.68, 1],
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="relative rounded-full p-1"
              >
                <OriginalLogoImage className="h-32 w-32 sm:h-40 sm:w-40" priority />
              </motion.div>
            </div>

            {/* Phrase reveal */}
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.95, duration: 0.55, ease: 'easeOut' }}
              className="mt-4 text-center text-3xl font-bold text-[#641321] sm:text-4xl"
              style={{ fontFamily: 'var(--font-hand)' }}
            >
              Good food. Great adda.
            </motion.p>

            {/* Bottom decorative burgundy line & brand subtitle */}
            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ delay: 1.05, duration: 0.5, ease: 'easeOut' }}
              className="mt-3 h-[2px] w-40 bg-[#641321]/75"
              aria-hidden="true"
            />

            <motion.p
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.55, duration: 0.5, ease: 'easeOut' }}
              className="mt-3 text-xs font-bold uppercase tracking-[0.2em] text-[#641321]/85"
            >
              Addaholic Café × Bakeaholic Bakery
            </motion.p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
