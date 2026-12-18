import { useEffect, useRef, useState } from "react";

import type { LanguageCode } from "@/lib/languages";
import copy from "@/assets/Copy.svg";
import sound from "@/assets/sound_max_fill.svg";

type CopyFeedback = "copied" | "error" | null;

interface Props {
  readonly text: string;
  readonly lang: LanguageCode;
  readonly label: string;
}

const FEEDBACK_TIMEOUT_MS = 2000;

function Options(props: Props) {
  const { text, lang, label } = props;
  const [copyFeedback, setCopyFeedback] = useState<CopyFeedback>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const showFeedback = (feedback: Exclude<CopyFeedback, null>) => {
    setCopyFeedback(feedback);

    if (feedbackTimerRef.current !== null) {
      clearTimeout(feedbackTimerRef.current);
    }

    feedbackTimerRef.current = setTimeout(() => {
      feedbackTimerRef.current = null;
      setCopyFeedback(null);
    }, FEEDBACK_TIMEOUT_MS);
  };

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current !== null) {
        clearTimeout(feedbackTimerRef.current);
        feedbackTimerRef.current = null;
      }

      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      utteranceRef.current = null;
    };
  }, []);

  const handleCopy = async () => {
    if (!text) {
      return;
    }

    if (!navigator.clipboard) {
      showFeedback("error");
      return;
    }

    try {
      await navigator.clipboard.writeText(text);
      showFeedback("copied");
    } catch {
      showFeedback("error");
    }
  };

  const finishSpeaking = (utterance: SpeechSynthesisUtterance) => {
    if (utteranceRef.current !== utterance) {
      return;
    }

    utteranceRef.current = null;
    setIsSpeaking(false);
  };

  const handleSpeak = () => {
    const trimmed = text.trim();

    if (!trimmed) {
      return;
    }

    if (
      typeof window === "undefined" ||
      !("speechSynthesis" in window) ||
      typeof SpeechSynthesisUtterance === "undefined"
    ) {
      return;
    }

    const utterance = new SpeechSynthesisUtterance(trimmed);
    utterance.lang = lang;
    utterance.onend = () => finishSpeaking(utterance);
    utterance.onerror = () => finishSpeaking(utterance);

    utteranceRef.current = utterance;
    window.speechSynthesis.cancel();
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleStop = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }

    utteranceRef.current = null;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  const feedbackLabel =
    copyFeedback === "copied"
      ? "Copiado"
      : copyFeedback === "error"
        ? "No se pudo copiar"
        : "";

  const isEmpty = text.trim().length === 0;

  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => void handleCopy()}
        aria-label={`Copiar ${label}`}
        disabled={isEmpty}
        className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-lg border-2 border-line bg-transparent p-2 transition-colors duration-500 ease-linear hover:bg-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft disabled:cursor-not-allowed disabled:opacity-50"
      >
        <img
          src={copy}
          alt=""
          aria-hidden="true"
          className="h-4 w-4 object-cover"
        />
      </button>
      <button
        type="button"
        onClick={handleSpeak}
        aria-label={`Escuchar ${label}`}
        disabled={isEmpty}
        className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-lg border-2 border-line bg-transparent p-2 transition-colors duration-500 ease-linear hover:bg-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft disabled:cursor-not-allowed disabled:opacity-50"
      >
        <img
          src={sound}
          alt=""
          aria-hidden="true"
          className="h-4 w-4 object-cover"
        />
      </button>
      {isSpeaking ? (
        <button
          type="button"
          onClick={handleStop}
          aria-label={`Detener lectura de ${label}`}
          className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-lg border-2 border-line bg-active p-2 transition-colors duration-500 ease-linear hover:bg-line focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft"
        >
          <span
            aria-hidden="true"
            className="block h-3 w-3 rounded-xs bg-ink"
          />
        </button>
      ) : null}
      <span aria-live="polite" className="min-w-20 text-xs text-ink-muted">
        {feedbackLabel}
      </span>
    </div>
  );
}

export default Options;
