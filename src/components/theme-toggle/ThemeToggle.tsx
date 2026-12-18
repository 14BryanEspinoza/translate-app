import type { Theme } from "@/lib/theme";

interface Props {
  readonly theme: Theme;
  readonly onToggle: () => void;
}

function ThemeToggle(props: Props) {
  const { theme, onToggle } = props;
  const isLight = theme === "light";

  return (
    <button
      id="theme-toggle"
      type="button"
      onClick={onToggle}
      aria-pressed={isLight}
      className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-line bg-surface px-3 py-2 text-xs font-bold text-ink transition-colors duration-300 hover:bg-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft"
    >
      Tema claro
    </button>
  );
}

export default ThemeToggle;
