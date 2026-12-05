"use client";

import { useState, useEffect, useRef, useCallback } from "react";

interface UseHorizontalScrollOptions {
  /** Fixed pixel offset per arrow click; defaults to 75% of container width when omitted. */
  stepPx?: number;
  /** Scroll edge threshold in pixels before disabling prev/next arrows. */
  thresholdPx?: number;
}

/**
 * Shared hook managing horizontal carousel scroll container ref and arrow enabled states.
 */
export function useHorizontalScroll(
  deps: readonly unknown[] = [],
  { stepPx, thresholdPx = 8 }: UseHorizontalScrollOptions = {}
) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollButtons = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > thresholdPx);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - thresholdPx);
  }, [thresholdPx]);

  useEffect(() => {
    updateScrollButtons();
    const el = scrollContainerRef.current;
    if (el) {
      el.addEventListener("scroll", updateScrollButtons, { passive: true });
    }
    window.addEventListener("resize", updateScrollButtons);

    return () => {
      if (el) {
        el.removeEventListener("scroll", updateScrollButtons);
      }
      window.removeEventListener("resize", updateScrollButtons);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [updateScrollButtons, ...deps]);

  const handleScroll = useCallback(
    (direction: "left" | "right") => {
      const el = scrollContainerRef.current;
      if (!el) return;
      const offset = stepPx ?? el.clientWidth * 0.75;
      el.scrollBy({
        left: direction === "left" ? -offset : offset,
        behavior: "smooth",
      });
    },
    [stepPx]
  );

  return {
    scrollContainerRef,
    canScrollLeft,
    canScrollRight,
    handleScroll,
  };
}
