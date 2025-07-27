// Import For Styles
import "./textBox.css";

// Interface Fro Props
interface Props {
  readonly id?: string;
  readonly valueRef: React.RefObject<HTMLInputElement | null>;
  readonly responseRef: React.RefObject<HTMLInputElement | null>;
  readonly requestText?: string;
  readonly responseText?: string;
  readonly onChange: (value: string) => void;
}

// Component TextBox
function TextBox(props: Props) {
  // Destructuring
  const { id, valueRef, responseRef, requestText, responseText, onChange } =
    props;

  // Handle Change Event
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    onChange(event.target.value);
  };

  return (
    <form id={id} action="#">
      <input
        type="text"
        value={id === "request" ? requestText : responseText}
        ref={id === "request" ? valueRef : responseRef}
        disabled={id === "response"}
        onChange={handleChange}
        size={500}
        maxLength={500}
      />
    </form>
  );
}

// Export For Default
export default TextBox;
