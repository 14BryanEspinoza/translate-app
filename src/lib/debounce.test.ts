import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { debounce } from "@/lib/debounce";

describe("debounce", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("coalesces rapid calls into a single invocation after the delay", () => {
    const fn = vi.fn<(value: string) => void>();
    const debounced = debounce(fn, 300);

    debounced("a");
    debounced("b");
    debounced("c");

    expect(fn).not.toHaveBeenCalled();

    vi.advanceTimersByTime(299);
    expect(fn).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith("c");
  });

  it("passes all arguments from the latest call", () => {
    const fn = vi.fn<(source: string, target: string, count: number) => void>();
    const debounced = debounce(fn, 200);

    debounced("en", "es", 1);
    debounced("fr", "de", 2);

    vi.advanceTimersByTime(200);

    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith("fr", "de", 2);
  });

  it("does not fire after cancel is called", () => {
    const fn = vi.fn<(value: string) => void>();
    const debounced = debounce(fn, 250);

    debounced("pending");
    debounced.cancel();

    vi.advanceTimersByTime(1000);

    expect(fn).not.toHaveBeenCalled();
  });

  it("allows a new call to fire after the previous one resolved", () => {
    const fn = vi.fn<(value: string) => void>();
    const debounced = debounce(fn, 150);

    debounced("first");
    vi.advanceTimersByTime(150);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenLastCalledWith("first");

    debounced("second");
    vi.advanceTimersByTime(149);
    expect(fn).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(1);
    expect(fn).toHaveBeenCalledTimes(2);
    expect(fn).toHaveBeenLastCalledWith("second");
  });

  it("reschedules when called again after cancel", () => {
    const fn = vi.fn<(value: string) => void>();
    const debounced = debounce(fn, 200);

    debounced("cancelled");
    debounced.cancel();
    debounced("kept");

    vi.advanceTimersByTime(200);

    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith("kept");
  });
});
