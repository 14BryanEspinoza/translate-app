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

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <textarea
        id={id}
        className="h-[100px] w-full resize-none border border-transparent bg-transparent p-4 text-ink outline-none focus-visible:border-line"
        value={value}
        onChange={
          onChange ? (event) => onChange(event.target.value) : undefined
        }
        readOnly={readOnly}
        placeholder={placeholder}
        maxLength={maxLength}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        lang={lang}
        spellCheck={spellCheck}
      />
      {showCounter && maxLength !== undefined ? (
        <p className="text-right text-xs text-ink-muted">
          {value.length} / {maxLength}
        </p>
      ) : null}
    </div>
  );
}

export default TextBox;
