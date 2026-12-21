import { beforeEach, describe, expect, it } from "vitest";

import {
  LANGUAGES_STORAGE_KEY,
  readStoredLanguages,
  updateUrlLanguages,
  writeStoredLanguages,
} from "@/lib/language-preference";

beforeEach(() => {
  window.localStorage.clear();
  window.history.replaceState({}, "", "/");
});

describe("language preference persistence", () => {
  it("round-trips stored languages and ignores malformed storage", () => {
    writeStoredLanguages({ source: "fr", target: "de" });
    expect(readStoredLanguages()).toEqual({ source: "fr", target: "de" });

    window.localStorage.setItem(LANGUAGES_STORAGE_KEY, "{not-json");
    expect(readStoredLanguages()).toBeNull();

    window.localStorage.setItem(
      LANGUAGES_STORAGE_KEY,
      JSON.stringify({ source: "xx", target: "de" }),
    );
    expect(readStoredLanguages()).toEqual({ target: "de" });
  });

  it("writes languages into the URL without dropping other params or hash", () => {
    window.history.replaceState({}, "", "/?utm_source=test#result");

    updateUrlLanguages({ source: "fr", target: "de" });

    expect(window.location.search).toBe("?utm_source=test&from=fr&to=de");
    expect(window.location.hash).toBe("#result");
  });
});
