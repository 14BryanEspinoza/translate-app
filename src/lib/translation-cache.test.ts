import { describe, expect, it } from "vitest";

import {
  cacheTranslation,
  clearTranslationCache,
  getCachedTranslation,
  translationCacheKey,
} from "@/lib/translation-cache";

describe("translation cache", () => {
  it("separates entries by text, source and target", () => {
    clearTranslationCache();
    cacheTranslation("Hello", "en", "es", "Hola");

    expect(getCachedTranslation("  Hello  ", "en", "es")).toBe("Hola");
    expect(getCachedTranslation("Hello", "en", "fr")).toBeUndefined();
    expect(getCachedTranslation("Bye", "en", "es")).toBeUndefined();
    expect(translationCacheKey("Hello", "en", "es")).not.toBe(
      translationCacheKey("Hello", "es", "en"),
    );
  });

  it("overwrites and clears entries", () => {
    clearTranslationCache();
    cacheTranslation("Hello", "en", "es", "Hola");
    cacheTranslation("Hello", "en", "es", "Buenas");

    expect(getCachedTranslation("Hello", "en", "es")).toBe("Buenas");

    clearTranslationCache();
    expect(getCachedTranslation("Hello", "en", "es")).toBeUndefined();
  });
});
