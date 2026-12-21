import { describe, expect, it } from "vitest";

import {
  addHistoryEntry,
  createHistoryEntry,
  historyEntryId,
  MAX_HISTORY_ENTRIES,
  parseHistory,
  removeHistoryEntry,
} from "@/lib/history";

describe("translation history", () => {
  it("creates an entry with a stable id from text and languages", () => {
    const entry = createHistoryEntry({
      text: "  Hello  ",
      translatedText: "Hola",
      source: "en",
      target: "es",
      createdAt: 1,
    });

    expect(entry).toEqual({
      id: historyEntryId("Hello", "en", "es"),
      text: "Hello",
      translatedText: "Hola",
      source: "en",
      target: "es",
      createdAt: 1,
    });
  });

  it("deduplicates entries and keeps the newest first up to the cap", () => {
    let entries = [
      createHistoryEntry({
        text: "First",
        translatedText: "Primero",
        source: "en",
        target: "es",
        createdAt: 1,
      }),
    ];

    entries = addHistoryEntry(
      entries,
      createHistoryEntry({
        text: "First",
        translatedText: "Primero actualizado",
        source: "en",
        target: "es",
        createdAt: 2,
      }),
    );
    expect(entries).toHaveLength(1);
    expect(entries[0]?.createdAt).toBe(2);

    for (let index = 0; index < MAX_HISTORY_ENTRIES + 3; index += 1) {
      entries = addHistoryEntry(
        entries,
        createHistoryEntry({
          text: `Texto ${index}`,
          translatedText: `Text ${index}`,
          source: "es",
          target: "en",
          createdAt: index + 3,
        }),
      );
    }

    expect(entries).toHaveLength(MAX_HISTORY_ENTRIES);
    expect(entries[0]?.text).toBe(`Texto ${MAX_HISTORY_ENTRIES + 2}`);
  });

  it("removes entries by id", () => {
    const first = createHistoryEntry({
      text: "One",
      translatedText: "Uno",
      source: "en",
      target: "es",
    });
    const second = createHistoryEntry({
      text: "Two",
      translatedText: "Dos",
      source: "en",
      target: "es",
    });

    expect(removeHistoryEntry([first, second], first.id)).toEqual([second]);
  });

  it("ignores malformed storage and drops invalid entries", () => {
    expect(parseHistory(null)).toEqual([]);
    expect(parseHistory("{not-json")).toEqual([]);
    expect(parseHistory(JSON.stringify({ entries: [] }))).toEqual([]);

    const valid = createHistoryEntry({
      text: "Valid",
      translatedText: "Válido",
      source: "en",
      target: "es",
      createdAt: 10,
    });

    expect(
      parseHistory(
        JSON.stringify([
          { text: "Missing fields" },
          valid,
          { ...valid, source: "xx" },
        ]),
      ),
    ).toEqual([valid]);
  });
});
