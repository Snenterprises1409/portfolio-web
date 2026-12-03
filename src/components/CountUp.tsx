import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Server renders have no layout pass to measure, so a plain effect is used there.
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

type CountUpProps = {
  /** The number to count up to. */
  value: number;
  /** How long the count takes, in milliseconds. */
  duration?: number;
  /** Decimal places shown while counting. */
  decimals?: number;
  className?: string;
};

/**
 * A number that counts up from 0 when it is scrolled into view.
 *
 * The final value is what renders on the server and for visitors who ask for
 * reduced motion, so the real figure is never hidden behind an animation.
 */
export function CountUp({ value, duration = 1600, decimals = 0, className }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(value);
  const fromRef = useRef(0);
  const rafRef = useRef(0);
  const startedRef = useRef(false);
  const targetRef = useRef(value);
  targetRef.current = value;

  const animate = useCallback(
    (to: number) => {
      cancelAnimationFrame(rafRef.current);
      const from = fromRef.current;
      if (from === to) {
        setShown(to);
        return;
      }
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        setShown(from + (to - from) * easeOutCubic(t));
        if (t < 1) rafRef.current = requestAnimationFrame(step);
        else {
          fromRef.current = to;
          setShown(to);
        }
      };
      rafRef.current = requestAnimationFrame(step);
    },
    [duration],
  );

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    fromRef.current = 0;
    setShown(0);
    if (typeof IntersectionObserver === "undefined") {
      startedRef.current = true;
      animate(targetRef.current);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        startedRef.current = true;
        animate(targetRef.current);
      },
      { threshold: 0.3, rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(rafRef.current);
    };
  }, [animate]);

  // Keep the figure honest when the underlying count changes while it is on screen.
  useEffect(() => {
    if (startedRef.current && !prefersReducedMotion()) animate(value);
  }, [value, animate]);

  return (
    <span ref={ref} className={`tabular-nums ${className ?? ""}`.trim()}>
      {shown.toFixed(decimals)}
    </span>
  );
}
