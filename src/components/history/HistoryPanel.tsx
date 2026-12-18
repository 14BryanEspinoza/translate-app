import type { HistoryEntry } from "@/lib/history";
import { getLanguage } from "@/lib/languages";

interface Props {
  readonly entries: readonly HistoryEntry[];
  readonly onRestore: (entry: HistoryEntry) => void;
  readonly onRemove: (id: string) => void;
  readonly onClear: () => void;
}

const focusRingClass =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft";

function HistoryPanel(props: Props) {
  const { entries, onRestore, onRemove, onClear } = props;

  return (
    <section
      aria-label="Historial reciente"
      className="mx-auto w-full max-w-5xl px-4 pb-6 sm:px-6 lg:pb-8"
    >
      <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-ink">Historial reciente</h2>
          <button
            type="button"
            onClick={onClear}
            disabled={entries.length === 0}
            className={`min-h-11 cursor-pointer rounded-lg border border-line px-3 py-2 text-xs font-bold text-ink transition-colors duration-300 hover:bg-active disabled:cursor-not-allowed disabled:opacity-50 ${focusRingClass}`}
          >
            Limpiar historial
          </button>
        </div>

        {entries.length === 0 ? (
          <p className="mt-3 text-xs text-ink-muted">
            Aún no hay traducciones recientes.
          </p>
        ) : (
          <ul className="mt-3 flex flex-col gap-2">
            {entries.map((entry) => {
              const sourceName = getLanguage(entry.source).name;
              const targetName = getLanguage(entry.target).name;

              return (
                <li
                  key={entry.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-canvas p-2"
                >
                  <button
                    type="button"
                    onClick={() => onRestore(entry)}
                    className={`min-h-11 min-w-0 flex-1 cursor-pointer rounded-lg px-2 py-1 text-left text-sm text-ink transition-colors duration-300 hover:bg-active ${focusRingClass}`}
                  >
                    <span className="sr-only">Restaurar traducción: </span>
                    <span className="block truncate font-bold">
                      {entry.text}
                    </span>
                    <span className="block truncate text-xs text-ink-muted">
                      {sourceName} → {targetName} · {entry.translatedText}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemove(entry.id)}
                    aria-label={`Borrar traducción: ${entry.text}`}
                    className={`min-h-11 shrink-0 cursor-pointer rounded-lg border border-line px-3 py-2 text-xs font-bold text-ink transition-colors duration-300 hover:bg-active ${focusRingClass}`}
                  >
                    Borrar
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}

export default HistoryPanel;
