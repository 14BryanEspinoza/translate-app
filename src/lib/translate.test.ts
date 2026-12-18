import { describe, expect, it, vi } from "vitest";

import {
  MY_MEMORY_ENDPOINT,
  TranslateError,
  translateText,
  type TranslateErrorCode,
  type TranslateTextOptions,
} from "@/lib/translate";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function okBody(translatedText: string, extra: Record<string, unknown> = {}) {
  return {
    responseData: { translatedText },
    responseStatus: 200,
    ...extra,
  };
}

function createFetchMock(response: Response) {
  return vi.fn<typeof fetch>(async () => response);
}

async function expectTranslateError(
  promise: Promise<unknown>,
  expected: { code: TranslateErrorCode; status?: number; message?: string },
): Promise<TranslateError> {
  const error = await promise.then(
    () => undefined,
    (reason: unknown) => reason,
  );

  expect(error).toBeInstanceOf(TranslateError);
  expect(error).toMatchObject({ name: "TranslateError", ...expected });

  return error as TranslateError;
}

const baseOptions: Omit<TranslateTextOptions, "fetchFn"> = {
  text: "Hello world",
  source: "en",
  target: "es",
};

describe("translateText", () => {
  it("returns the translated text and builds the encoded MyMemory URL", async () => {
    const fetchFn = createFetchMock(jsonResponse(okBody("  Hola mundo  ")));

    const result = await translateText({
      text: "  Hello world  ",
      source: "en",
      target: "es",
      fetchFn,
    });

    expect(result).toBe("Hola mundo");
    expect(fetchFn).toHaveBeenCalledTimes(1);
    expect(fetchFn).toHaveBeenCalledWith(
      `${MY_MEMORY_ENDPOINT}?q=Hello%20world&langpair=en|es`,
      { signal: undefined },
    );
  });

  it("encodes special characters in the query", async () => {
    const fetchFn = createFetchMock(jsonResponse(okBody("How are you?")));

    await translateText({
      text: "¿Cómo estás?",
      source: "es",
      target: "en",
      fetchFn,
    });

    expect(fetchFn).toHaveBeenCalledWith(
      `${MY_MEMORY_ENDPOINT}?q=${encodeURIComponent("¿Cómo estás?")}&langpair=es|en`,
      { signal: undefined },
    );
  });

  it("returns an empty string without calling fetch for empty input", async () => {
    const fetchFn = createFetchMock(jsonResponse(okBody("unused")));

    await expect(
      translateText({ ...baseOptions, text: "", fetchFn }),
    ).resolves.toBe("");
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it("returns an empty string without calling fetch for whitespace-only input", async () => {
    const fetchFn = createFetchMock(jsonResponse(okBody("unused")));

    await expect(
      translateText({ ...baseOptions, text: "   \n\t  ", fetchFn }),
    ).resolves.toBe("");
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it("returns trimmed text unchanged when source equals target", async () => {
    const fetchFn = createFetchMock(jsonResponse(okBody("unused")));

    await expect(
      translateText({
        text: "  Same language  ",
        source: "en",
        target: "en",
        fetchFn,
      }),
    ).resolves.toBe("Same language");
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it("throws a quota error for HTTP 429", async () => {
    const fetchFn = createFetchMock(new Response(null, { status: 429 }));

    await expectTranslateError(translateText({ ...baseOptions, fetchFn }), {
      code: "quota",
      status: 429,
    });
  });

  it("throws an http error for other non-OK responses", async () => {
    const fetchFn = createFetchMock(new Response(null, { status: 500 }));

    await expectTranslateError(translateText({ ...baseOptions, fetchFn }), {
      code: "http",
      status: 500,
      message: "Translation request failed with HTTP 500.",
    });
  });

  it("throws invalid-response when the body is not valid JSON", async () => {
    const fetchFn = createFetchMock(
      new Response("not-json", {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );

    const error = await expectTranslateError(
      translateText({ ...baseOptions, fetchFn }),
      { code: "invalid-response" },
    );
    expect(error.cause).toBeInstanceOf(SyntaxError);
  });

  it("throws invalid-response when the body fails the schema", async () => {
    const fetchFn = createFetchMock(
      jsonResponse({ responseData: { translatedText: 123 } }),
    );

    await expectTranslateError(translateText({ ...baseOptions, fetchFn }), {
      code: "invalid-response",
    });
  });

  it("throws invalid-response when responseData is missing", async () => {
    const fetchFn = createFetchMock(jsonResponse({ responseStatus: 200 }));

    await expectTranslateError(translateText({ ...baseOptions, fetchFn }), {
      code: "invalid-response",
    });
  });

  it("throws quota when quotaFinished is true", async () => {
    const fetchFn = createFetchMock(
      jsonResponse(
        okBody("ignored", {
          quotaFinished: true,
          responseDetails:
            "MYMEMORY WARNING: YOU USED ALL AVAILABLE FREE TRANSLATIONS.",
        }),
      ),
    );

    await expectTranslateError(translateText({ ...baseOptions, fetchFn }), {
      code: "quota",
      message: "MYMEMORY WARNING: YOU USED ALL AVAILABLE FREE TRANSLATIONS.",
    });
  });

  it('throws quota when responseStatus is the string "403"', async () => {
    const fetchFn = createFetchMock(
      jsonResponse(okBody("ignored", { responseStatus: "403" })),
    );

    await expectTranslateError(translateText({ ...baseOptions, fetchFn }), {
      code: "quota",
      status: 403,
    });
  });

  it("throws quota when responseStatus is the number 403", async () => {
    const fetchFn = createFetchMock(
      jsonResponse(okBody("ignored", { responseStatus: 403 })),
    );

    await expectTranslateError(translateText({ ...baseOptions, fetchFn }), {
      code: "quota",
      status: 403,
    });
  });

  it("throws quota when responseStatus is 429", async () => {
    const fetchFn = createFetchMock(
      jsonResponse(okBody("ignored", { responseStatus: 429 })),
    );

    await expectTranslateError(translateText({ ...baseOptions, fetchFn }), {
      code: "quota",
      status: 429,
    });
  });

  it("throws http for a non-quota non-200 responseStatus", async () => {
    const fetchFn = createFetchMock(
      jsonResponse(
        okBody("ignored", {
          responseStatus: "418",
          responseDetails: "Unsupported language pair",
        }),
      ),
    );

    await expectTranslateError(translateText({ ...baseOptions, fetchFn }), {
      code: "http",
      status: 418,
      message: "Unsupported language pair",
    });
  });

  it("throws http for a non-numeric responseStatus with fallback message", async () => {
    const fetchFn = createFetchMock(
      jsonResponse(okBody("ignored", { responseStatus: "INVALID" })),
    );

    await expectTranslateError(translateText({ ...baseOptions, fetchFn }), {
      code: "http",
      message: "Translation service returned status INVALID.",
    });
  });

  it('accepts responseStatus "200" as success', async () => {
    const fetchFn = createFetchMock(
      jsonResponse(okBody("  Bonjour  ", { responseStatus: "200" })),
    );

    await expect(translateText({ ...baseOptions, fetchFn })).resolves.toBe(
      "Bonjour",
    );
  });

  it("accepts a response without responseStatus or optional fields", async () => {
    const fetchFn = createFetchMock(
      jsonResponse({ responseData: { translatedText: "Hola" } }),
    );

    await expect(translateText({ ...baseOptions, fetchFn })).resolves.toBe(
      "Hola",
    );
  });

  it("throws network when fetch rejects", async () => {
    const cause = new TypeError("Failed to fetch");
    const fetchFn = vi.fn<typeof fetch>(async () => {
      throw cause;
    });

    const error = await expectTranslateError(
      translateText({ ...baseOptions, fetchFn }),
      {
        code: "network",
        message: "Could not reach the translation service.",
      },
    );
    expect(error.cause).toBe(cause);
  });

  it("throws aborted on AbortError and forwards the signal", async () => {
    const controller = new AbortController();
    const fetchFn = vi.fn<typeof fetch>(async (...args) => {
      const [, init] = args;
      const abortError = new DOMException(
        "The operation was aborted.",
        "AbortError",
      );

      if (init?.signal?.aborted) {
        throw abortError;
      }

      await new Promise<void>((resolve) => {
        init?.signal?.addEventListener("abort", () => resolve(), {
          once: true,
        });
      });

      throw abortError;
    });

    const promise = translateText({
      ...baseOptions,
      signal: controller.signal,
      fetchFn,
    });
    controller.abort();

    await expectTranslateError(promise, { code: "aborted" });
    expect(fetchFn).toHaveBeenCalledTimes(1);
    expect(fetchFn).toHaveBeenCalledWith(expect.any(String), {
      signal: controller.signal,
    });
  });

  it("throws aborted when fetch rejects with an AbortError", async () => {
    const fetchFn = vi.fn<typeof fetch>(async () => {
      throw new DOMException("The operation was aborted.", "AbortError");
    });

    await expectTranslateError(translateText({ ...baseOptions, fetchFn }), {
      code: "aborted",
    });
  });

  it("throws aborted when signal is aborted even if fetch fails generically", async () => {
    const controller = new AbortController();
    controller.abort();
    const fetchFn = vi.fn<typeof fetch>(async () => {
      throw new Error("generic failure");
    });

    await expectTranslateError(
      translateText({
        ...baseOptions,
        signal: controller.signal,
        fetchFn,
      }),
      { code: "aborted" },
    );
  });
});
