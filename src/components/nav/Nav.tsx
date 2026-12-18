import { LANGUAGES, type LanguageCode } from "../../lib/languages";
import left from "../../assets/Horizontal_top_left_main.svg";

interface Props {
  readonly id: string;
  readonly label: string;
  readonly value: LanguageCode;
  readonly onChange: (value: string) => void;
  readonly onSwap?: () => void;
}

function Nav(props: Props) {
  const { id, label, value, onChange, onSwap } = props;

  return (
    <div className="flex w-full flex-wrap items-center justify-between gap-2">
      <div className="flex min-w-0 flex-1 items-center">
        <label htmlFor={id} className="sr-only">
          {label}
        </label>
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="min-h-11 w-full min-w-0 cursor-pointer rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink transition-colors duration-300 hover:bg-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft"
        >
          {LANGUAGES.map((language) => (
            <option
              key={language.code}
              value={language.code}
              className="bg-canvas text-ink"
            >
              {language.name}
            </option>
          ))}
        </select>
      </div>
      {onSwap ? (
        <button
          type="button"
          onClick={onSwap}
          aria-label="Intercambiar idiomas"
          className="inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border-2 border-line bg-transparent p-2 transition-colors duration-500 ease-linear hover:bg-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft"
        >
          <img
            src={left}
            alt=""
            aria-hidden="true"
            className="h-4 w-4 object-cover"
          />
        </button>
      ) : null}
    </div>
  );
}

export default Nav;
