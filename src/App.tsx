import Card from "./components/card/Card";
import { useTranslation } from "./hooks/useTranslation";
import logo from "./assets/logo.svg";

function App() {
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
    <>
      <div className="mt-4 text-center">
        <img
          src={logo}
          alt="TranslateApp"
          className="h-auto w-[200px] object-cover"
        />
      </div>
      <div className="flex h-[70vh] w-full items-center justify-center gap-4">
        <Card variant="request" {...sharedCardProps} />
        <Card variant="response" {...sharedCardProps} />
      </div>
    </>
  );
}

export default App;
