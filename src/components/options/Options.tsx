import copy from "../../assets/Copy.svg";
import sound from "../../assets/sound_max_fill.svg";
import "./options.css";

type Props = {
  readonly valueRef: React.RefObject<HTMLInputElement | null>;
  readonly responseRef: React.RefObject<HTMLInputElement | null>;
};

function Options(props: Props) {
  const { valueRef, responseRef } = props;

  const portapapeles = () => {
    if (valueRef.current) {
      navigator.clipboard.writeText(valueRef.current.value);
    }

    if (responseRef.current) {
      navigator.clipboard.writeText(responseRef.current.value);
    }
  };

  const sonido = () => {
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
      <button onClick={portapapeles} className="btn">
        <img src={copy} alt="copy" />
      </button>
      <button onClick={sonido} className="btn">
        <img src={sound} alt="sound" />
      </button>
    </div>
  );
}

export default Options;
