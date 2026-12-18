import type { LanguageCode } from "@/lib/languages";
import {
  MAX_INPUT_LENGTH,
  type TranslationStatus,
} from "@/hooks/useTranslation";
import Nav from "@/components/nav/Nav";
import Options from "@/components/options/Options";
import TextBox from "@/components/textBox/TextBox";
import BtnTraductor from "@/components/btnTraductor/BtnTraductor";

interface Props {
  readonly variant: "request" | "response";
  readonly source: LanguageCode;
  readonly target: LanguageCode;
  readonly inputText: string;
  readonly translatedText: string;
  readonly status: TranslationStatus;
  readonly errorMessage: string | null;
  readonly onInputChange: (value: string) => void;
  readonly onSourceChange: (value: string) => void;
  readonly onTargetChange: (value: string) => void;
  readonly onSwap: () => void;
  readonly onTranslate: () => void;
  readonly onRetry: () => void;
}

const ERROR_ID = "response-error";

function Card(props: Props) {
  const {
    variant,
    source,
    target,
    inputText,
    translatedText,
    status,
    errorMessage,
    onInputChange,
    onSourceChange,
    onTargetChange,
    onSwap,
    onTranslate,
    onRetry,
  } = props;

  const isRequest = variant === "request";
  const language = isRequest ? source : target;
  const handleLanguageChange = isRequest ? onSourceChange : onTargetChange;
  const text = isRequest ? inputText : translatedText;
  const hasError = !isRequest && status === "error" && errorMessage !== null;

  return (
    <section
      aria-label={isRequest ? "Texto original" : "Traducción"}
      aria-busy={!isRequest && status === "loading" ? true : undefined}
      className={`flex w-full flex-col gap-4 rounded-2xl border border-line p-4 sm:p-5 lg:max-w-[500px] lg:flex-1 ${
        isRequest ? "bg-surface" : "bg-canvas"
      }`}
    >
      <Nav
        id={isRequest ? "request-language" : "response-language"}
        label={isRequest ? "Idioma de origen" : "Idioma de destino"}
        value={language}
        onChange={handleLanguageChange}
        onSwap={isRequest ? onSwap : undefined}
      />
      <TextBox
        id={isRequest ? "request-text" : "response-text"}
        label={isRequest ? "Texto a traducir" : "Texto traducido"}
        value={text}
        onChange={isRequest ? onInputChange : undefined}
        readOnly={!isRequest}
        placeholder={
          isRequest
            ? "Escribe el texto a traducir"
            : "La traducción aparecerá aquí"
        }
        maxLength={isRequest ? MAX_INPUT_LENGTH : undefined}
        showCounter={isRequest}
        invalid={hasError}
        describedBy={hasError ? ERROR_ID : undefined}
        lang={language}
        spellCheck={isRequest}
      />
      {isRequest ? null : (
        <div className="min-h-8">
          {status === "loading" ? (
            <p role="status" className="text-xs text-ink-muted">
              Traduciendo…
            </p>
          ) : null}
          {hasError ? (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-2 text-xs text-red-300"
            >
              <p id={ERROR_ID} className="min-w-0 flex-1">
                {errorMessage}
              </p>
              <button
                type="button"
                onClick={onRetry}
                className="min-h-11 shrink-0 cursor-pointer rounded-lg border border-line px-3 py-2 text-ink transition-colors duration-300 hover:bg-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft"
              >
                Reintentar
              </button>
            </div>
          ) : null}
          <p aria-live="polite" className="sr-only">
            {status === "success" && translatedText ? "Traducción lista." : ""}
          </p>
        </div>
      )}
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
        <Options
          text={text}
          lang={language}
          label={isRequest ? "texto original" : "traducción"}
        />
        {isRequest ? <BtnTraductor onClick={onTranslate} /> : null}
      </div>
    </section>
  );
}

export default Card;
