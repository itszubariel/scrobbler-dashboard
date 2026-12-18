import { useEffect, useState } from "react";

export function useCountUp(target: number, ms = 1100): number {
  const [value, setValue] = useState(0);
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    if (!target || still) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / ms);
      setValue(Math.round(target * (1 - Math.pow(1 - t, 4))));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms, still]);

  return still || !target ? target : value;
}
