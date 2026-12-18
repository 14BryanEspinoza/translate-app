import type { LanguageCode } from "@/lib/languages";

const cache = new Map<string, string>();

export function translationCacheKey(
  text: string,
  source: LanguageCode,
  target: LanguageCode,
): string {
  return JSON.stringify([text.trim(), source, target]);
}

export function getCachedTranslation(
  text: string,
  source: LanguageCode,
  target: LanguageCode,
): string | undefined {
  return cache.get(translationCacheKey(text, source, target));
}

export function cacheTranslation(
  text: string,
  source: LanguageCode,
  target: LanguageCode,
  translatedText: string,
): void {
  cache.set(translationCacheKey(text, source, target), translatedText);
}

export function clearTranslationCache(): void {
  cache.clear();
}
