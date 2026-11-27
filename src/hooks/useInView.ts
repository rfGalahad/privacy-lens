import { useEffect, useRef, useState } from 'react';

/** Becomes true once, the first time the element nears the viewport. */
export const useInView = <T extends Element>(enabled = true) => {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      // Fire when the top edge is 10% up from the bottom of the viewport.
      // A plain threshold can fail on tall lists that never reach 15% visible.
      { rootMargin: '0px 0px -10% 0px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [enabled]);

  return [ref, inView] as const;
};