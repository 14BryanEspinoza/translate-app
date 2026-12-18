import {
  DEFAULT_SOURCE,
  DEFAULT_TARGET,
  isLanguageCode,
  type LanguageCode,
} from "@/lib/languages";

export interface LanguagePair {
  readonly source: LanguageCode;
  readonly target: LanguageCode;
}

export const LANGUAGES_STORAGE_KEY = "translate-app:languages";

export function parseLanguagesFromSearch(
  search: string,
): Partial<LanguagePair> {
  const params = new URLSearchParams(search);
  const source = params.get("from");
  const target = params.get("to");

  return {
    ...(isLanguageCode(source) ? { source } : {}),
    ...(isLanguageCode(target) ? { target } : {}),
  };
}

export function readStoredLanguages(): Partial<LanguagePair> | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(LANGUAGES_STORAGE_KEY);
    if (!raw) {
      return null;
    }

    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) {
      return null;
    }

    const record = parsed as Record<string, unknown>;

    return {
      ...(isLanguageCode(record.source) ? { source: record.source } : {}),
      ...(isLanguageCode(record.target) ? { target: record.target } : {}),
    };
  } catch {
    return null;
  }
}

export function writeStoredLanguages({ source, target }: LanguagePair): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(
      LANGUAGES_STORAGE_KEY,
      JSON.stringify({ source, target }),
    );
  } catch {
    // Storage can be unavailable in private mode; language selection still works.
  }
}

export function resolveInitialLanguages(
  search: string,
  stored: Partial<LanguagePair> | null,
): LanguagePair {
  const fromUrl = parseLanguagesFromSearch(search);

  return {
    source: fromUrl.source ?? stored?.source ?? DEFAULT_SOURCE,
    target: fromUrl.target ?? stored?.target ?? DEFAULT_TARGET,
  };
}

export function updateUrlLanguages({ source, target }: LanguagePair): void {
  if (typeof window === "undefined") {
    return;
  }

  const url = new URL(window.location.href);
  url.searchParams.set("from", source);
  url.searchParams.set("to", target);

  const next = `${url.pathname}${url.search}${url.hash}`;
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;

  if (next !== current) {
    window.history.replaceState(window.history.state, "", next);
  }
}
