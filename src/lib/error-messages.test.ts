import { describe, expect, it } from "vitest";

import { getTranslateErrorMessage } from "@/lib/error-messages";
import { TranslateError } from "@/lib/translate";

describe("getTranslateErrorMessage", () => {
  it("maps quota errors to a translation limit message", () => {
    const message = getTranslateErrorMessage(
      new TranslateError("Translation quota exceeded.", { code: "quota" }),
    );

    expect(message).toContain("límite");
    expect(message).toContain("más tarde");
  });

  it("maps network errors to a connectivity message", () => {
    const message = getTranslateErrorMessage(
      new TranslateError("Could not reach the translation service.", {
        code: "network",
      }),
    );

    expect(message).toContain("conectar");
    expect(message).toContain("conexión");
  });

  it("maps http errors to a translation service error message", () => {
    const message = getTranslateErrorMessage(
      new TranslateError("Translation request failed with HTTP 500.", {
        code: "http",
        status: 500,
      }),
    );

    expect(message).toContain("servicio de traducción");
    expect(message).toContain("Inténtalo de nuevo");
  });

  it("maps invalid-response errors to the same service error message", () => {
    const httpMessage = getTranslateErrorMessage(
      new TranslateError("Translation request failed with HTTP 500.", {
        code: "http",
        status: 500,
      }),
    );
    const invalidMessage = getTranslateErrorMessage(
      new TranslateError("Translation service returned invalid JSON.", {
        code: "invalid-response",
      }),
    );

    expect(invalidMessage).toBe(httpMessage);
    expect(invalidMessage).toContain("servicio de traducción");
  });

  it("returns an empty string for aborted errors", () => {
    const message = getTranslateErrorMessage(
      new TranslateError("Translation request was aborted.", {
        code: "aborted",
      }),
    );

    expect(message).toBe("");
  });

  it("maps unknown Error instances to a generic message", () => {
    const message = getTranslateErrorMessage(new Error("boom"));

    expect(message).toContain("inesperado");
    expect(message).toContain("Inténtalo de nuevo");
  });

  it("maps non-Error values to a generic message", () => {
    const message = getTranslateErrorMessage("boom");

    expect(message).toContain("inesperado");
    expect(message).toBe(getTranslateErrorMessage(undefined));
  });
});
