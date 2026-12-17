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
    <div className="flex w-full items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <label htmlFor={id} className="sr-only">
          {label}
        </label>
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="cursor-pointer rounded-lg border border-line bg-canvas px-3 py-2 text-ink transition-colors duration-300 outline-none hover:bg-active focus-visible:ring-2 focus-visible:ring-accent-soft"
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
          className="cursor-pointer rounded-lg border-2 border-line bg-transparent p-2 transition-colors duration-500 ease-linear hover:bg-ink-muted focus-visible:ring-2 focus-visible:ring-accent-soft"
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
