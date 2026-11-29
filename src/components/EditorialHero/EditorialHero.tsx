import { motion } from 'motion/react';
import { Sparkles } from 'lucide-react';
import { ChaiSteamSvg, KulhadDoodle, OriginalLogoImage } from '../BrandIllustrations';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

export function EditorialHero() {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <section
      aria-label="Addaholic editorial welcome"
      className="relative overflow-hidden border-b border-[#3D352B] bg-[#141310] retro-grain"
    >
      {/* Decorative editorial corner lines */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#641321] via-[#FFCC00] to-[#641321]"
        aria-hidden="true"
      />

      <div className="mx-auto max-w-4xl px-3 py-4 sm:px-5 sm:py-6">
        <div className="grid grid-cols-12 items-stretch gap-3">
          {/* Primary Golden-Yellow Editorial Bento Block */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
            className="col-span-8 flex flex-col justify-between rounded-sm border-2 border-[#641321] bg-[#FFCC00] p-3.5 text-[#141310] brutal-shadow-burgundy sm:col-span-8 sm:p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 rounded-sm bg-[#641321] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#FFCC00]">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                Retro Adda Edition
              </span>
              <span
                className="hidden text-lg font-bold text-[#641321] sm:inline"
                style={{ fontFamily: 'var(--font-hand)' }}
              >
                Est. at your table
              </span>
            </div>

            <div className="my-2 sm:my-3">
              <h1
                className="text-[2rem] leading-[0.95] font-extrabold tracking-tight text-[#641321] sm:text-5xl"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Chai.
                <br />
                Food.
                <br />
                Adda.
              </h1>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-[#641321]/25 pt-2">
              <p
                className="text-base font-bold text-[#141310] sm:text-xl"
                style={{ fontFamily: 'var(--font-hand)' }}
              >
                Good times served fresh.
              </p>
              <KulhadDoodle className="h-7 w-7 shrink-0 text-[#641321]/85 sm:h-8 sm:w-8" />
            </div>
          </motion.div>

          {/* Right Bento Seal Card featuring the original Addaholic logo creatively */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: 0.06, ease: 'easeOut' }}
            className="col-span-4 flex flex-col items-center justify-between rounded-sm border-2 border-[#3D352B] bg-[#641321] p-2.5 text-center text-[#F5E7CE] brutal-shadow-gold sm:col-span-4 sm:p-4"
          >
            <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#FFCC00]/90 sm:text-[10px]">
              House Seal
            </span>

            <div className="relative my-1 flex flex-col items-center justify-center">
              <ChaiSteamSvg
                className="-mb-2 h-6 w-10 sm:h-7 sm:w-12"
                stroke="#FFCC00"
              />
              <div className="relative rounded-full bg-[#141310]/25 p-1 ring-1 ring-[#FFCC00]/45">
                <OriginalLogoImage
                  className="h-16 w-16 sm:h-24 sm:w-24"
                  priority
                />
              </div>
            </div>

            <span
              className="text-xs font-bold leading-tight text-[#FFCC00] sm:text-base"
              style={{ fontFamily: 'var(--font-hand)' }}
            >
              Order at table
            </span>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
