// Import For Img
import copy from "../../assets/Copy.svg";
import sound from "../../assets/sound_max_fill.svg";

// Interface Props
interface Props {
  readonly valueRef: React.RefObject<HTMLInputElement | null>;
  readonly responseRef: React.RefObject<HTMLInputElement | null>;
}

// Component Options
function Options(props: Props) {
  // Destructuring
  const { valueRef, responseRef } = props;

  const handleCopy = () => {
    if (valueRef.current) {
      navigator.clipboard.writeText(valueRef.current.value);
    }

    if (responseRef.current) {
      navigator.clipboard.writeText(responseRef.current.value);
    }
  };

  const handleSound = () => {
    if (valueRef.current) {
      const text = valueRef.current.value;
      const utterance = new SpeechSynthesisUtterance(text);
      speechSynthesis.speak(utterance);
    }

    if (responseRef.current) {
      const text = responseRef.current.value;
      const utterance = new SpeechSynthesisUtterance(text);
      speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="flex justify-start gap-2">
      {/* Btn Copy */}
      <button
        onClick={handleCopy}
        className="cursor-pointer rounded-lg border-2 border-line bg-transparent p-2 transition-colors duration-500 ease-linear hover:bg-ink-muted"
      >
        <img src={copy} alt="copy" className="h-full w-full object-cover" />
      </button>
      {/* Btn Sound */}
      <button
        onClick={handleSound}
        className="cursor-pointer rounded-lg border-2 border-line bg-transparent p-2 transition-colors duration-500 ease-linear hover:bg-ink-muted"
      >
        <img src={sound} alt="sound" className="h-full w-full object-cover" />
      </button>
    </div>
  );
}

// Export For Default
export default Options;
