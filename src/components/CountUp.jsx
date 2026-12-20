import { useEffect, useState } from 'react';

export function CountUp({ target, duration = 900 }) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const start = performance.now();
    const numericTarget = Number(target) || 0;

    function tick(now) {
      const k = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - k, 3);
      setValue(Math.round(numericTarget * eased));
      if (k < 1) {
        rafId = requestAnimationFrame(tick);
      }
    }

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, duration]);

  return <>{value}</>;
}
