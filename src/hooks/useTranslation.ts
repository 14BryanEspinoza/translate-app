import { useCallback, useEffect, useRef, useState } from "react";

import { debounce } from "@/lib/debounce";
import { getTranslateErrorMessage } from "@/lib/error-messages";
import { isLanguageCode, type LanguageCode } from "@/lib/languages";
import {
  readStoredLanguages,
  resolveInitialLanguages,
  updateUrlLanguages,
  writeStoredLanguages,
  type LanguagePair,
} from "@/lib/language-preference";
import { TranslateError, translateText } from "@/lib/translate";
import {
  cacheTranslation,
  getCachedTranslation,
} from "@/lib/translation-cache";

export type TranslationStatus = "idle" | "loading" | "success" | "error";

export const MAX_INPUT_LENGTH = 500;

const INITIAL_INPUT_TEXT = "Hello, how are you?";
const DEBOUNCE_MS = 400;

export interface UseTranslationResult {
  readonly source: LanguageCode;
  readonly target: LanguageCode;
  readonly inputText: string;
  readonly translatedText: string;
  readonly status: TranslationStatus;
  readonly errorMessage: string | null;
  readonly setInputText: (value: string) => void;
  readonly setSource: (value: string) => void;
  readonly setTarget: (value: string) => void;
  readonly swap: () => void;
  readonly translateNow: () => void;
  readonly retry: () => void;
}

interface LatestRequest {
  inputText: string;
  source: LanguageCode;
  target: LanguageCode;
}

export function useTranslation(): UseTranslationResult {
  const [languages, setLanguages] = useState<LanguagePair>(() =>
    resolveInitialLanguages(window.location.search, readStoredLanguages()),
  );
  const { source, target } = languages;
  const [inputText, setInputTextState] = useState<string>(INITIAL_INPUT_TEXT);
  const [translatedText, setTranslatedText] = useState<string>("");
  const [status, setStatus] = useState<TranslationStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const latestRequestRef = useRef<LatestRequest>({
    inputText: INITIAL_INPUT_TEXT,
    source,
    target,
  });
  const abortRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);

  // Keep the latest input values available to the stable debounced runner
  // without recreating the debounced function on every render.
  useEffect(() => {
    latestRequestRef.current = { inputText, source, target };
  });

  const runTranslation = useCallback(() => {
    const current = latestRequestRef.current;
    const trimmed = current.inputText.trim();

    requestIdRef.current += 1;
    const requestId = requestIdRef.current;

    abortRef.current?.abort();
    abortRef.current = null;

    if (!trimmed) {
      setTranslatedText("");
      setStatus("idle");
      setErrorMessage(null);
      return;
    }

    if (current.source === current.target) {
      setTranslatedText(trimmed);
      setStatus("success");
      setErrorMessage(null);
      return;
    }

    const cached = getCachedTranslation(
      trimmed,
      current.source,
      current.target,
    );

    if (cached !== undefined) {
      setTranslatedText(cached);
      setStatus("success");
      setErrorMessage(null);
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;

    // A new valid request starts from a clean result so a failed or stale
    // translation is never shown next to newer input.
    setTranslatedText("");
    setStatus("loading");
    setErrorMessage(null);

    translateText({
      text: trimmed,
      source: current.source,
      target: current.target,
      signal: controller.signal,
    })
      .then((result) => {
        if (requestId !== requestIdRef.current) {
          return;
        }

        cacheTranslation(
          current.inputText,
          current.source,
          current.target,
          result,
        );
        setTranslatedText(result);
        setStatus("success");
        setErrorMessage(null);
      })
      .catch((error: unknown) => {
        if (requestId !== requestIdRef.current || controller.signal.aborted) {
          return;
        }

        if (error instanceof TranslateError && error.code === "aborted") {
          return;
        }

        setTranslatedText("");
        setStatus("error");
        setErrorMessage(getTranslateErrorMessage(error));
      })
      .finally(() => {
        if (abortRef.current === controller) {
          abortRef.current = null;
        }
      });
  }, []);

  // One stable debounced runner for the lifetime of the hook.
  const [debouncedTranslate] = useState(() =>
    debounce(runTranslation, DEBOUNCE_MS),
  );

  useEffect(() => {
    const trimmed = inputText.trim();

    if (!trimmed) {
      setTranslatedText("");
      setStatus("idle");
      setErrorMessage(null);
      return;
    }

    if (source === target) {
      setTranslatedText(trimmed);
      setStatus("success");
      setErrorMessage(null);
      return;
    }

    // Status becomes "loading" as soon as a valid request is scheduled, so the
    // UI reacts while typing; the network call runs after the debounce.
    setTranslatedText("");
    setStatus("loading");
    setErrorMessage(null);
    debouncedTranslate();

    return () => {
      debouncedTranslate.cancel();
      abortRef.current?.abort();
      abortRef.current = null;
      requestIdRef.current += 1;
    };
  }, [inputText, source, target, debouncedTranslate]);

  useEffect(() => {
    writeStoredLanguages({ source, target });
    updateUrlLanguages({ source, target });
  }, [source, target]);

  const setInputText = useCallback((value: string) => {
    setInputTextState(value);
  }, []);

  const setSource = useCallback((value: string) => {
    if (isLanguageCode(value)) {
      setLanguages((current) =>
        current.source === value ? current : { ...current, source: value },
      );
    }
  }, []);

  const setTarget = useCallback((value: string) => {
    if (isLanguageCode(value)) {
      setLanguages((current) =>
        current.target === value ? current : { ...current, target: value },
      );
    }
  }, []);

  const swap = useCallback(() => {
    setLanguages((current) => ({
      source: current.target,
      target: current.source,
    }));

    const nextInput = translatedText.trim();
    if (nextInput) {
      setInputTextState(nextInput.slice(0, MAX_INPUT_LENGTH));
    }
  }, [translatedText]);

  const translateNow = useCallback(() => {
    debouncedTranslate.cancel();
    runTranslation();
  }, [debouncedTranslate, runTranslation]);

  return {
    source,
    target,
    inputText,
    translatedText,
    status,
    errorMessage,
    setInputText,
    setSource,
    setTarget,
    swap,
    translateNow,
    retry: translateNow,
  };
}
