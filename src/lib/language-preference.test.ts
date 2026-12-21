import { describe, expect, it } from "vitest";

import {
  parseLanguagesFromSearch,
  resolveInitialLanguages,
} from "@/lib/language-preference";

describe("language preferences", () => {
  it("parses valid language codes from the query string", () => {
    expect(parseLanguagesFromSearch("?from=fr&to=de")).toEqual({
      source: "fr",
      target: "de",
    });
    expect(parseLanguagesFromSearch("?from=xx&to=de")).toEqual({
      target: "de",
    });
  });

  it("resolves URL values over stored values over defaults", () => {
    expect(resolveInitialLanguages("?from=fr", { target: "de" })).toEqual({
      source: "fr",
      target: "de",
    });
    expect(resolveInitialLanguages("", { source: "fr", target: "de" })).toEqual(
      { source: "fr", target: "de" },
    );
    expect(resolveInitialLanguages("", null)).toEqual({
      source: "en",
      target: "es",
    });
  });
});
