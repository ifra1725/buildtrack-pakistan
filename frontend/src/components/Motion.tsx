import React, { useEffect, useRef, useState } from 'react';

/**
 * Smoothly animates numbers (even inside strings like "PKR 1072.00 Cr", "140+", "78%", "4/6")
 * using requestAnimationFrame with cubic ease-out.
 */
export const AnimatedValue: React.FC<{ value: string | number; duration?: number }> = ({
  value,
  duration = 750,
}) => {
  const strVal = String(value);
  // Match first numeric token (with optional decimals)
  const match = strVal.match(/^([^0-9-]*)(-?\d+(?:\.\d+)?)(.*)$/);
  const [display, setDisplay] = useState<string>(strVal);

  useEffect(() => {
    if (!match) {
      setDisplay(strVal);
      return;
    }
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setDisplay(strVal);
      return;
    }

    const prefix = match[1];
    const target = parseFloat(match[2]);
    const suffix = match[3];
    const decimals = match[2].includes('.') ? match[2].split('.')[1].length : 0;

    if (!Number.isFinite(target) || target === 0) {
      setDisplay(strVal);
      return;
    }

    let raf = 0;
    const start = performance.now();

    const step = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - t, 3);
      const current = target * eased;
      const formatted = decimals > 0 ? current.toFixed(decimals) : Math.round(current).toString();
      setDisplay(`${prefix}${formatted}${suffix}`);
      if (t < 1) {
        raf = requestAnimationFrame(step);
      } else {
        setDisplay(strVal);
      }
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [strVal, duration]);

  return <span className="tabular-nums">{display}</span>;
};

/**
 * Animates progress bar width smoothly from 0% to target percentage on mount/change.
 */
export const AnimatedProgress: React.FC<{
  percent: number;
  barClass?: string;
  trackClass?: string;
}> = ({ percent, barClass = 'bg-[#2563EB]', trackClass = 'h-2 bg-slate-100' }) => {
  const safe = Math.max(0, Math.min(100, Number(percent) || 0));
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const id = requestAnimationFrame(() => setWidth(safe));
    return () => cancelAnimationFrame(id);
  }, [safe]);

  return (
    <div className={`${trackClass} rounded-full overflow-hidden`}>
      <div
        className={`bt-progress-fill h-full ${barClass} rounded-full relative overflow-hidden`}
        style={{ width: `${width}%` }}
      >
        <span className="bt-bar-sheen absolute inset-0" />
      </div>
    </div>
  );
};

/**
 * Reveals content smoothly with fade + slide-up as it enters viewport.
 */
export const RevealSection: React.FC<{
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
}> = ({ children, className = '', delayMs = 0 }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.08 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`transition-all duration-700 ease-out ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
      } ${className}`}
    >
      {children}
    </div>
  );
};
