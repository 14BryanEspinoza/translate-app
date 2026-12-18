interface Props {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly onChange?: (value: string) => void;
  readonly readOnly?: boolean;
  readonly placeholder?: string;
  readonly maxLength?: number;
  readonly showCounter?: boolean;
  readonly invalid?: boolean;
  readonly describedBy?: string;
  readonly lang?: string;
  readonly spellCheck?: boolean;
}

function TextBox(props: Props) {
  const {
    id,
    label,
    value,
    onChange,
    readOnly = false,
    placeholder,
    maxLength,
    showCounter = false,
    invalid = false,
    describedBy,
    lang,
    spellCheck,
  } = props;

  const counterId = showCounter ? `${id}-counter` : undefined;
  const describedByIds =
    [describedBy, counterId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-1">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <textarea
        id={id}
        className="min-h-36 w-full flex-1 resize-none rounded-lg border border-line bg-transparent p-4 text-ink transition-colors duration-300 placeholder:text-ink-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft sm:min-h-44"
        value={value}
        onChange={
          onChange ? (event) => onChange(event.target.value) : undefined
        }
        readOnly={readOnly}
        placeholder={placeholder}
        maxLength={maxLength}
        aria-invalid={invalid || undefined}
        aria-describedby={describedByIds}
        lang={lang}
        spellCheck={spellCheck}
      />
      {showCounter && maxLength !== undefined ? (
        <p id={counterId} className="text-right text-xs text-ink-muted">
          {value.length} / {maxLength}
        </p>
      ) : null}
    </div>
  );
}

export default TextBox;
