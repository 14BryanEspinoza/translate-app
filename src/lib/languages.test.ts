import { describe, expect, it } from "vitest";

import {
  DEFAULT_SOURCE,
  DEFAULT_TARGET,
  LANGUAGES,
  getLanguage,
  isLanguageCode,
  toLangPair,
} from "@/lib/languages";

describe("languages catalog", () => {
  it("contains between 12 and 16 languages with unique ISO 639-1 codes", () => {
    expect(LANGUAGES.length).toBeGreaterThanOrEqual(12);
    expect(LANGUAGES.length).toBeLessThanOrEqual(16);

    const codes = LANGUAGES.map((language) => language.code);
    expect(new Set(codes).size).toBe(codes.length);

    for (const code of codes) {
      expect(code).toMatch(/^[a-z]{2}$/);
    }
  });

  it("includes the required common languages", () => {
    const codes = LANGUAGES.map((language) => language.code);

    for (const required of [
      "en",
      "es",
      "fr",
      "pt",
      "de",
      "it",
      "ja",
      "zh",
      "ru",
      "ar",
      "ko",
      "nl",
    ]) {
      expect(codes).toContain(required);
    }
  });

  it("uses non-empty Spanish display names with correct accents", () => {
    for (const language of LANGUAGES) {
      expect(language.name.trim().length).toBeGreaterThan(0);
    }

    expect(getLanguage("en").name).toBe("Inglés");
    expect(getLanguage("es").name).toBe("Español");
    expect(getLanguage("fr").name).toBe("Francés");
    expect(getLanguage("pt").name).toBe("Portugués");
    expect(getLanguage("de").name).toBe("Alemán");
    expect(getLanguage("ja").name).toBe("Japonés");
    expect(getLanguage("ar").name).toBe("Árabe");
    expect(getLanguage("nl").name).toBe("Neerlandés");
  });

  it("exposes defaults that belong to the catalog", () => {
    expect(DEFAULT_SOURCE).toBe("en");
    expect(DEFAULT_TARGET).toBe("es");
    expect(isLanguageCode(DEFAULT_SOURCE)).toBe(true);
    expect(isLanguageCode(DEFAULT_TARGET)).toBe(true);
  });
});

describe("isLanguageCode", () => {
  it("returns true for catalog codes", () => {
    expect(isLanguageCode("en")).toBe(true);
    expect(isLanguageCode("es")).toBe(true);
    expect(isLanguageCode("ja")).toBe(true);
  });

  it("returns false for unknown or non-string values", () => {
    expect(isLanguageCode("xx")).toBe(false);
    expect(isLanguageCode("EN")).toBe(false);
    expect(isLanguageCode("")).toBe(false);
    expect(isLanguageCode(null)).toBe(false);
    expect(isLanguageCode(42)).toBe(false);
    expect(isLanguageCode({ code: "en" })).toBe(false);
  });
});

describe("toLangPair", () => {
  it("builds a MyMemory langpair string", () => {
    expect(toLangPair("en", "es")).toBe("en|es");
    expect(toLangPair("fr", "de")).toBe("fr|de");
  });
});
