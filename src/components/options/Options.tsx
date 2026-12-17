import { useEffect, useRef, useState } from "react";

import type { LanguageCode } from "../../lib/languages";
import copy from "../../assets/Copy.svg";
import sound from "../../assets/sound_max_fill.svg";

type CopyFeedback = "copied" | "error" | null;

interface Props {
  readonly text: string;
  readonly lang: LanguageCode;
}

const FEEDBACK_TIMEOUT_MS = 2000;

function Options(props: Props) {
  const { text, lang } = props;
  const [copyFeedback, setCopyFeedback] = useState<CopyFeedback>(null);
  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  };

  const feedbackLabel =
    copyFeedback === "copied"
      ? "Copiado"
      : copyFeedback === "error"
        ? "No se pudo copiar"
        : "";

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => void handleCopy()}
        aria-label="Copiar texto"
        className="cursor-pointer rounded-lg border-2 border-line bg-transparent p-2 transition-colors duration-500 ease-linear hover:bg-ink-muted focus-visible:ring-2 focus-visible:ring-accent-soft"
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
        aria-label="Escuchar texto"
        className="cursor-pointer rounded-lg border-2 border-line bg-transparent p-2 transition-colors duration-500 ease-linear hover:bg-ink-muted focus-visible:ring-2 focus-visible:ring-accent-soft"
      >
        <img
          src={sound}
          alt=""
          aria-hidden="true"
          className="h-4 w-4 object-cover"
        />
      </button>
      <span aria-live="polite" className="min-w-24 text-xs text-ink-muted">
        {feedbackLabel}
      </span>
    </div>
  );
}

export default Options;
