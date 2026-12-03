import { act, renderHook } from "@testing-library/react";
import type { UIEvent } from "react";
import { describe, expect, it } from "vitest";
import { useRowScroll } from "./use-row-scroll";

function scrollEvent(left: number, top = 0) {
  const track = document.createElement("div");
  Object.defineProperties(track, {
    scrollLeft: { value: left }, scrollTop: { value: top },
    scrollWidth: { value: 1200 }, clientWidth: { value: 390 },
  });
  return { currentTarget: track } as UIEvent<HTMLDivElement>;
}

describe("Per-row swipe hint dismissal", () => {
  it("dismisses the scrolled row without dismissing an untouched row", () => {
    const first = renderHook(() => useRowScroll());
    const second = renderHook(() => useRowScroll());
    expect(first.result.current.hasScrolled).toBe(false);
    act(() => first.result.current.onScroll(scrollEvent(1)));
    expect(first.result.current.hasScrolled).toBe(true);
    expect(second.result.current.hasScrolled).toBe(false);
  });

  it("does not bring the hint back after returning to the start", () => {
    const row = renderHook(() => useRowScroll());
    act(() => row.result.current.onScroll(scrollEvent(120)));
    expect(row.result.current.hasScrolled).toBe(true);
    act(() => row.result.current.onScroll(scrollEvent(0)));
    expect(row.result.current.hasScrolled).toBe(true);
    expect(row.result.current.atStart).toBe(true);
  });

  it("keeps the hint for zero horizontal movement, including vertical scrolling", () => {
    const row = renderHook(() => useRowScroll());
    act(() => row.result.current.onScroll(scrollEvent(0, 300)));
    expect(row.result.current.hasScrolled).toBe(false);
    expect(row.result.current.canScroll).toBe(true);
  });
});