export const LANGUAGES = [
  { code: "en", name: "Inglés" },
  { code: "es", name: "Español" },
  { code: "fr", name: "Francés" },
  { code: "pt", name: "Portugués" },
  { code: "de", name: "Alemán" },
  { code: "it", name: "Italiano" },
  { code: "ja", name: "Japonés" },
  { code: "zh", name: "Chino" },
  { code: "ru", name: "Ruso" },
  { code: "ar", name: "Árabe" },
  { code: "ko", name: "Coreano" },
  { code: "nl", name: "Neerlandés" },
  { code: "sv", name: "Sueco" },
  { code: "pl", name: "Polaco" },
  { code: "tr", name: "Turco" },
] as const satisfies readonly { code: string; name: string }[];

export type Language = (typeof LANGUAGES)[number];
export type LanguageCode = Language["code"];

export const DEFAULT_SOURCE: LanguageCode = "en";
export const DEFAULT_TARGET: LanguageCode = "es";

const LANGUAGE_CODES = new Set<string>(
  LANGUAGES.map((language) => language.code),
);

export function isLanguageCode(value: unknown): value is LanguageCode {
  return typeof value === "string" && LANGUAGE_CODES.has(value);
}

export function getLanguage(code: LanguageCode): Language {
  const language = LANGUAGES.find((entry) => entry.code === code);

  if (!language) {
    throw new RangeError(`Unknown language code: ${code}`);
  }

  return language;
}

export function toLangPair(source: LanguageCode, target: LanguageCode): string {
  return `${source}|${target}`;
}
