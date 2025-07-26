// Importaciones de estilos
import "./textBox.css";

// Interfaz de los props
type Props = {
  readonly id?: string;
  readonly valueRef: React.RefObject<HTMLInputElement | null>;
  readonly responseRef: React.RefObject<HTMLInputElement | null>;
  readonly requestText?: string;
  readonly responseText?: string;
  readonly onChange: (value: string) => void;
};

// Función principal del componente
function TextBox(props: Props) {
  const { id, valueRef, responseRef, requestText, responseText, onChange } =
    props; // Desestructuracion

  console.log("TextBox", responseText);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    onChange(event.target.value);
  };

  return (
    <form id={id} action="#">
      <input
        type="text"
        value={id === "request" ? requestText : responseText}
        onChange={handleChange}
        ref={id === "request" ? valueRef : responseRef}
        disabled={id === "response"}
        size={500}
        maxLength={500}
      />
    </form>
  );
}

export default TextBox;
