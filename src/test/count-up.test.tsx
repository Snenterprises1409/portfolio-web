import { act, render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CountUp } from "@/components/CountUp";

type ObserverEntry = { isIntersecting: boolean };
type ObserverCb = (entries: ObserverEntry[]) => void;

const originalMatchMedia = window.matchMedia;

function stubClock() {
  const frames: FrameRequestCallback[] = [];
  let now = 0;
  vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
    frames.push(cb);
    return frames.length;
  });
  vi.stubGlobal("cancelAnimationFrame", () => {});
  vi.stubGlobal("performance", { now: () => now });
  return {
    /** Runs every queued frame after advancing the clock, like a browser would. */
    run(durationMs: number) {
      now += durationMs;
      const queued = frames.splice(0, frames.length);
      queued.forEach((cb) => cb(now));
    },
  };
}

function stubIntersectionObserver() {
  let fire: ObserverCb | null = null;
  class FakeIO {
    constructor(cb: ObserverCb) {
      fire = cb;
    }
    observe() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
  }
  vi.stubGlobal("IntersectionObserver", FakeIO);
  return {
    reveal() {
      fire?.([{ isIntersecting: true }]);
    },
  };
}

function reducedMotionOn() {
  window.matchMedia = (query: string) => ({
    matches: query.includes("prefers-reduced-motion"),
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => true,
  });
}

beforeEach(() => {
  stubClock();
});

afterEach(() => {
  vi.unstubAllGlobals();
  window.matchMedia = originalMatchMedia;
});

describe("CountUp", () => {
  it("puts the real figure in the server-rendered page", () => {
    expect(renderToStaticMarkup(<CountUp value={74} />)).toContain("74");
  });

  it("waits at 0 until the number is scrolled into view, then counts up to it", () => {
    const io = stubIntersectionObserver();
    const clock = stubClock();
    const { container } = render(<CountUp value={74} duration={1000} />);

    expect(container.textContent).toBe("0");

    act(() => {
      io.reveal();
      clock.run(500);
    });
    const halfway = Number(container.textContent);
    expect(halfway).toBeGreaterThan(0);
    expect(halfway).toBeLessThan(74);

    act(() => {
      clock.run(500);
    });
    expect(container.textContent).toBe("74");
  });

  it("supports decimal figures such as an average rating", () => {
    const io = stubIntersectionObserver();
    const clock = stubClock();
    const { container } = render(<CountUp value={4.6} duration={1000} decimals={1} />);

    act(() => {
      io.reveal();
      clock.run(500);
    });
    expect(Number(container.textContent)).toBeGreaterThan(0);
    expect(Number(container.textContent)).toBeLessThan(4.6);

    act(() => {
      clock.run(500);
    });
    expect(container.textContent).toBe("4.6");
  });

  it("never animates for visitors who ask for reduced motion", () => {
    reducedMotionOn();
    stubIntersectionObserver();
    const raf = vi.fn();
    vi.stubGlobal("requestAnimationFrame", raf);

    render(<CountUp value={74} />);

    expect(screen.getByText("74")).toBeInTheDocument();
    expect(raf).not.toHaveBeenCalled();
  });
});
