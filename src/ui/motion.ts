/**
 * Motion helpers. Presentational only: no service calls, no flow logic.
 * Every helper checks prefers-reduced-motion and does nothing (or jumps to
 * the end state) when the visitor asked for less motion. CSS animations are
 * covered by the reduced-motion block at the end of app.css.
 */
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { flushSync } from 'react-dom';

/** Shared timing; keep in step with the --motion-* tokens in tokens.css. */
export const MOTION = {
  fast: 140,
  base: 260,
  slow: 420,
  easeOut: 'cubic-bezier(0.22, 1, 0.36, 1)',
} as const;

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

export type MotionDirection = 'forward' | 'back' | 'none';

/**
 * Slides the page content in when `key` changes: from the inline end when
 * moving forward, from the inline start when going back, so it follows the
 * reading direction in both English and Arabic. The sticky header stays put.
 */
export function useEnterMotion(
  ref: RefObject<HTMLElement | null>,
  key: string,
  direction: MotionDirection,
  selector = '.page, .action-bar',
) {
  const first = useRef(true);
  useLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const root = ref.current;
    if (!root || prefersReducedMotion()) return;
    const rtl = getComputedStyle(root).direction === 'rtl';
    const sign = direction === 'back' ? -1 : 1;
    const offset = direction === 'none' ? 0 : 28 * sign * (rtl ? -1 : 1);
    root.querySelectorAll<HTMLElement>(selector).forEach((el, i) => {
      if (typeof el.animate !== 'function') return;
      const isBar = el.classList.contains('action-bar');
      el.animate(
        isBar
          ? [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }]
          : [{ opacity: 0, transform: `translateX(${offset}px)` }, { opacity: 1, transform: 'none' }],
        { duration: MOTION.base + i * 60, easing: MOTION.easeOut },
      );
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}

/** Remembers the previous value of an ordered position and returns the direction of travel. */
export function useDirection(position: number): MotionDirection {
  const prev = useRef(position);
  const dir: MotionDirection = position > prev.current ? 'forward' : position < prev.current ? 'back' : 'none';
  useEffect(() => {
    prev.current = position;
  }, [position]);
  return dir;
}

/** Counts a number up to `target` (for speed figures). Jumps straight there with reduced motion. */
export function useCountUp(target: number, duration = 700): number {
  const [value, setValue] = useState(() => (prefersReducedMotion() ? target : 0));
  const from = useRef(value);
  useEffect(() => {
    if (prefersReducedMotion() || typeof requestAnimationFrame !== 'function') {
      setValue(target);
      return;
    }
    const start = performance.now();
    const origin = from.current;
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - t) ** 3;
      const next = origin + (target - origin) * eased;
      from.current = next;
      setValue(next);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);
  return value;
}

type ViewTransitionDocument = Document & { startViewTransition?: (cb: () => void) => unknown };

/**
 * Runs a state change inside a cross-fade (View Transitions API) where the
 * browser supports it; otherwise, or with reduced motion, applies it directly.
 * Used for theme and language switches.
 */
export function withViewTransition(update: () => void) {
  const doc = document as ViewTransitionDocument;
  if (!doc.startViewTransition || prefersReducedMotion()) {
    update();
    return;
  }
  doc.startViewTransition(() => flushSync(update));
}

/**
 * Tap feedback for choices that move the journey on: the tapped item shows a
 * short loading state, then the action runs. Extra taps while one is pending
 * are ignored. With reduced motion the action runs at once.
 */
export function usePendingAction(delay = 450) {
  const [pending, setPending] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const run = (id: string, action: () => void) => {
    if (pending) return;
    if (prefersReducedMotion()) {
      action();
      return;
    }
    setPending(id);
    timer.current = window.setTimeout(() => {
      setPending(null);
      action();
    }, delay);
  };
  return { pending, run };
}
