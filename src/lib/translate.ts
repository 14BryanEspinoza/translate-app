import { z } from "zod";

import type { LanguageCode } from "@/lib/languages";

export const MY_MEMORY_ENDPOINT = "https://api.mymemory.translated.net/get";

const myMemoryResponseSchema = z.object({
  responseData: z.object({
    translatedText: z.string(),
  }),
  responseStatus: z.union([z.number(), z.string()]).optional(),
  responseDetails: z.string().optional(),
  quotaFinished: z.boolean().optional(),
});

export type TranslateErrorCode =
  "http" | "network" | "quota" | "invalid-response" | "aborted";

export interface TranslateErrorOptions {
  code: TranslateErrorCode;
  status?: number;
  cause?: unknown;
}

export class TranslateError extends Error {
  readonly code: TranslateErrorCode;
  readonly status?: number;

  constructor(message: string, options: TranslateErrorOptions) {
    super(message, { cause: options.cause });
    this.name = "TranslateError";
    this.code = options.code;
    this.status = options.status;
  }
}

export interface TranslateTextOptions {
  text: string;
  source: LanguageCode;
  target: LanguageCode;
  signal?: AbortSignal;
  fetchFn?: typeof fetch;
}

function toNumericStatus(
  value: number | string | undefined,
): number | undefined {
  if (value === undefined) {
    return undefined;
  }

  const parsed = typeof value === "number" ? value : Number(value);

  return Number.isFinite(parsed) ? parsed : undefined;
}

function isAbortError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "name" in error &&
    error.name === "AbortError"
  );
}

export async function translateText({
  text,
  source,
  target,
  signal,
  fetchFn = fetch,
}: TranslateTextOptions): Promise<string> {
  const trimmed = text.trim();

  if (!trimmed) {
    return "";
  }

  if (source === target) {
    return trimmed;
  }

  const url = `${MY_MEMORY_ENDPOINT}?q=${encodeURIComponent(trimmed)}&langpair=${source}|${target}`;

  let response: Response;

  try {
    response = await fetchFn(url, { signal });
  } catch (error) {
    if (signal?.aborted || isAbortError(error)) {
      throw new TranslateError("Translation request was aborted.", {
        code: "aborted",
        cause: error,
      });
    }

    throw new TranslateError("Could not reach the translation service.", {
      code: "network",
      cause: error,
    });
  }

  if (!response.ok) {
    if (response.status === 429) {
      throw new TranslateError("Translation quota exceeded.", {
        code: "quota",
        status: response.status,
      });
    }

    throw new TranslateError(
      `Translation request failed with HTTP ${response.status}.`,
      {
        code: "http",
        status: response.status,
      },
    );
  }

  let payload: unknown;

  try {
    payload = await response.json();
  } catch (error) {
    throw new TranslateError("Translation service returned invalid JSON.", {
      code: "invalid-response",
      cause: error,
    });
  }

  const parsed = myMemoryResponseSchema.safeParse(payload);

  if (!parsed.success) {
    throw new TranslateError(
      "Translation service returned an unexpected response.",
      {
        code: "invalid-response",
        cause: parsed.error,
      },
    );
  }

  const { responseData, responseStatus, responseDetails, quotaFinished } =
    parsed.data;
  const numericStatus = toNumericStatus(responseStatus);
  const isQuotaStatus = numericStatus === 403 || numericStatus === 429;

  if (quotaFinished === true || isQuotaStatus) {
    throw new TranslateError(responseDetails || "Translation quota exceeded.", {
      code: "quota",
      status: isQuotaStatus ? numericStatus : undefined,
    });
  }

  if (responseStatus !== undefined && numericStatus !== 200) {
    throw new TranslateError(
      responseDetails ||
        `Translation service returned status ${String(responseStatus)}.`,
      {
        code: "http",
        status: numericStatus,
      },
    );
  }

  return responseData.translatedText.trim();
}
