import { z } from "zod";

import { isLanguageCode, type LanguageCode } from "@/lib/languages";

export interface HistoryEntry {
  readonly id: string;
  readonly text: string;
  readonly translatedText: string;
  readonly source: LanguageCode;
  readonly target: LanguageCode;
  readonly createdAt: number;
}

export const HISTORY_STORAGE_KEY = "translate-app:history";
export const MAX_HISTORY_ENTRIES = 10;

const historyEntrySchema = z.object({
  id: z.string().min(1),
  text: z.string().min(1),
  translatedText: z.string(),
  source: z.custom<LanguageCode>(isLanguageCode),
  target: z.custom<LanguageCode>(isLanguageCode),
  createdAt: z.number(),
});

export function historyEntryId(
  text: string,
  source: LanguageCode,
  target: LanguageCode,
): string {
  return JSON.stringify([text.trim(), source, target]);
}

export function parseHistory(raw: string | null): HistoryEntry[] {
  if (!raw) {
    return [];
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }

  if (!Array.isArray(parsed)) {
    return [];
  }

  const entries: HistoryEntry[] = [];
  for (const item of parsed) {
    const result = historyEntrySchema.safeParse(item);
    if (result.success) {
      entries.push(result.data);
    }
    if (entries.length === MAX_HISTORY_ENTRIES) {
      break;
    }
  }

  return entries;
}

export function readStoredHistory(): HistoryEntry[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    return parseHistory(window.localStorage.getItem(HISTORY_STORAGE_KEY));
  } catch {
    return [];
  }
}

export function writeStoredHistory(entries: readonly HistoryEntry[]): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Storage can be unavailable in private mode; history still works in memory.
  }
}

export interface NewHistoryEntry {
  readonly text: string;
  readonly translatedText: string;
  readonly source: LanguageCode;
  readonly target: LanguageCode;
  readonly createdAt?: number;
}

export function createHistoryEntry(input: NewHistoryEntry): HistoryEntry {
  const text = input.text.trim();

  return {
    id: historyEntryId(text, input.source, input.target),
    text,
    translatedText: input.translatedText,
    source: input.source,
    target: input.target,
    createdAt: input.createdAt ?? Date.now(),
  };
}

export function addHistoryEntry(
  entries: readonly HistoryEntry[],
  entry: HistoryEntry,
): HistoryEntry[] {
  return [
    entry,
    ...entries.filter((existing) => existing.id !== entry.id),
  ].slice(0, MAX_HISTORY_ENTRIES);
}

export function removeHistoryEntry(
  entries: readonly HistoryEntry[],
  id: string,
): HistoryEntry[] {
  return entries.filter((entry) => entry.id !== id);
}
