import { useLayoutEffect, useRef } from 'react';

/**
 * FLIP layout animation: children marked data-flip="<id>" glide from their previous
 * position to the new one whenever `deps` change (filtering, searching, resizing).
 */
export default function useFlip(containerRef, deps) {
  const previous = useRef(new Map());

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const reduce = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const origin = container.getBoundingClientRect();
    const next = new Map();
    container.querySelectorAll('[data-flip]').forEach((el) => {
      const r = el.getBoundingClientRect();
      const pos = { x: r.left - origin.left + container.scrollLeft, y: r.top - origin.top + container.scrollTop };
      next.set(el.dataset.flip, pos);
      const old = previous.current.get(el.dataset.flip);
      if (!old || reduce || typeof el.animate !== 'function') return;
      const dx = old.x - pos.x;
      const dy = old.y - pos.y;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
      el.animate(
        [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }],
        { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' }
      );
    });
    previous.current = next;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
