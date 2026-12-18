import Card from "@/components/card/Card";
import Footer from "@/components/footer/Footer";
import HistoryPanel from "@/components/history/HistoryPanel";
import ThemeToggle from "@/components/theme-toggle/ThemeToggle";
import { useTheme } from "@/hooks/useTheme";
import { useTranslation } from "@/hooks/useTranslation";
import logo from "@/assets/logo.svg";

function App() {
  const { theme, toggleTheme } = useTheme();
  const {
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
    retry,
    history,
    restoreHistoryEntry,
    removeHistoryEntry,
    clearHistory,
  } = useTranslation();

  const sharedCardProps = {
    source,
    target,
    inputText,
    translatedText,
    status,
    errorMessage,
    onInputChange: setInputText,
    onSourceChange: setSource,
    onTargetChange: setTarget,
    onSwap: swap,
    onTranslate: translateNow,
    onRetry: retry,
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="relative px-4 pt-6 sm:pt-8">
        <h1 className="sr-only">Traductor de idiomas</h1>
        <img
          src={logo}
          alt="TranslateApp"
          className="theme-logo mx-auto h-auto w-28 object-cover sm:w-44 lg:w-52"
        />
        <div className="absolute top-6 right-3 sm:top-8 sm:right-6">
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 px-4 py-6 sm:px-6 sm:py-8 lg:flex-row lg:items-stretch lg:justify-center lg:gap-6 lg:py-10">
        <Card variant="request" {...sharedCardProps} />
        <Card variant="response" {...sharedCardProps} />
      </main>
      <HistoryPanel
        entries={history}
        onRestore={restoreHistoryEntry}
        onRemove={removeHistoryEntry}
        onClear={clearHistory}
      />
      <Footer />
    </div>
  );
}

export default App;
