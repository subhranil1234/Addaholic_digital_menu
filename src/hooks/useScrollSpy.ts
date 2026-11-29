import { useEffect, useState } from 'react';

/**
 * Tracks which category section is currently near the top of the viewport.
 */
export function useScrollSpy(sectionIds: string[], offsetPx = 155): string {
  const [activeId, setActiveId] = useState<string>(sectionIds[0] ?? '');

  useEffect(() => {
    if (sectionIds.length === 0) return;

    let rafId = 0;

    const updateActive = () => {
      rafId = 0;
      let current = sectionIds[0];

      for (const id of sectionIds) {
        const el = document.getElementById(`category-${id}`);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= offsetPx) {
          current = id;
        } else {
          break;
        }
      }

      setActiveId(current);
    };

    const onScroll = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(updateActive);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    rafId = window.requestAnimationFrame(updateActive);

    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
    };
  }, [sectionIds, offsetPx]);

  if (sectionIds.length === 0) return '';
  return sectionIds.includes(activeId) ? activeId : sectionIds[0];
}
