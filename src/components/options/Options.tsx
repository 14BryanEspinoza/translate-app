// Import For Img
import copy from "../../assets/Copy.svg";
import sound from "../../assets/sound_max_fill.svg";
// Import For Styles
import "./options.css";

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
    <div className="options">
      {/* Btn Copy */}
      <button onClick={handleCopy} className="btn">
        <img src={copy} alt="copy" />
      </button>
      {/* Btn Sound */}
      <button onClick={handleSound} className="btn">
        <img src={sound} alt="sound" />
      </button>
    </div>
  );
}

// Export For Default
export default Options;
