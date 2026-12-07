export type CubicBezier = readonly [number, number, number, number];

export const SPRING_ENTER: CubicBezier = [0.34, 1.56, 0.64, 1];
export const SPRING_LEAVE: CubicBezier = [0.34, 1.4, 0.64, 1];

function sampleCurve(a: number, b: number, c: number, u: number): number {
  return ((a * u + b) * u + c) * u;
}

function sampleCurveDerivative(
  a: number,
  b: number,
  c: number,
  u: number,
): number {
  return (3 * a * u + 2 * b) * u + c;
}

/**
 * Evaluates a CSS cubic-bezier(x1, y1, x2, y2) timing function at normalized time t in [0, 1].
 * Supports overshoot control points (y1 > 1 or y2 > 1) just like CSS transitions.
 */
export function cubicBezier([x1, y1, x2, y2]: CubicBezier): (
  t: number,
) => number {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;

  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;

  return (t: number): number => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;

    // Solve X(u) = t via Newton-Raphson with bisection fallback
    let u = t;
    for (let i = 0; i < 6; i++) {
      const err = sampleCurve(ax, bx, cx, u) - t;
      if (Math.abs(err) < 1e-6) break;
      const d = sampleCurveDerivative(ax, bx, cx, u);
      if (Math.abs(d) < 1e-6) break;
      u -= err / d;
    }

    if (u < 0 || u > 1 || Math.abs(sampleCurve(ax, bx, cx, u) - t) > 1e-4) {
      let lo = 0;
      let hi = 1;
      u = t;
      for (let i = 0; i < 12; i++) {
        const x = sampleCurve(ax, bx, cx, u);
        if (Math.abs(x - t) < 1e-6) break;
        if (t > x) lo = u;
        else hi = u;
        u = (lo + hi) * 0.5;
      }
    }

    return sampleCurve(ay, by, cy, u);
  };
}

export function lerp(from: number, to: number, t: number): number {
  return from + (to - from) * t;
}

export function fmt(n: number): string {
  return Math.abs(n) < 1e-4 ? "0" : Number(n.toFixed(3)).toString();
}

export interface HoverMorphOptions {
  enterDuration: number;
  leaveDuration?: number;
  enterEasing?: CubicBezier;
  leaveEasing?: CubicBezier;
  delay?: number;
  onUpdate: (t: number) => void;
}

/**
 * Attaches hover-driven SVG morphing to the nearest interactive trigger
 * (button / .group / svg) using requestAnimationFrame for WebKit + Chromium parity.
 */
export function attachHoverMorph(
  svg: SVGSVGElement,
  options: HoverMorphOptions,
): () => void {
  const {
    enterDuration,
    leaveDuration = enterDuration,
    enterEasing = SPRING_ENTER,
    leaveEasing = enterEasing,
    delay = 0,
    onUpdate,
  } = options;

  const enterEase = cubicBezier(enterEasing);
  const leaveEase = cubicBezier(leaveEasing);

  const trigger: Element = svg.closest("button, .group") ?? svg;

  let current = 0;
  let isHovered = false;
  let rafId: number | null = null;
  let hoverWatchId: number | null = null;
  let timerId: ReturnType<typeof setTimeout> | null = null;

  const cancelPending = () => {
    if (timerId !== null) {
      clearTimeout(timerId);
      timerId = null;
    }
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  const stopHoverWatch = () => {
    if (hoverWatchId !== null) {
      cancelAnimationFrame(hoverWatchId);
      hoverWatchId = null;
    }
  };

  const animateTo = (
    target: number,
    duration: number,
    ease: (t: number) => number,
  ) => {
    cancelPending();
    if (Math.abs(current - target) < 1e-4) {
      current = target;
      onUpdate(current);
      return;
    }

    const run = () => {
      const from = current;
      const startTime = performance.now();

      const step = (now: number) => {
        const raw = duration <= 0 ? 1 : Math.min(1, (now - startTime) / duration);
        current = lerp(from, target, ease(raw));
        onUpdate(current);

        if (raw < 1) {
          rafId = requestAnimationFrame(step);
        } else {
          current = target;
          onUpdate(current);
          rafId = null;
        }
      };

      rafId = requestAnimationFrame(step);
    };

    if (delay > 0) {
      timerId = setTimeout(() => {
        timerId = null;
        run();
      }, delay);
    } else {
      run();
    }
  };

  const handleLeave = () => {
    if (!isHovered && current === 0) return;
    isHovered = false;
    stopHoverWatch();
    animateTo(0, leaveDuration, leaveEase);
  };

  const watchHover = () => {
    if (!isHovered) {
      hoverWatchId = null;
      return;
    }
    if (!trigger.isConnected || !trigger.matches(":hover")) {
      handleLeave();
      return;
    }
    hoverWatchId = requestAnimationFrame(watchHover);
  };

  const handleEnter = () => {
    isHovered = true;
    animateTo(1, enterDuration, enterEase);
    stopHoverWatch();
    hoverWatchId = requestAnimationFrame(watchHover);
  };

  trigger.addEventListener("mouseenter", handleEnter);
  trigger.addEventListener("mouseleave", handleLeave);

  return () => {
    cancelPending();
    stopHoverWatch();
    trigger.removeEventListener("mouseenter", handleEnter);
    trigger.removeEventListener("mouseleave", handleLeave);
  };
}
