// Importaciones de los componentes
import BtnTraductor from "../btnTraductor/BtnTraductor";
import TextBox from "../textBox/TextBox";
import Options from "../options/Options";
import Nav from "../nav/Nav";
// Importación de estilos
import "./card.css";

// Interfaz de los props
interface Props {
  readonly className?: string;
  readonly type?: boolean;
  readonly valueRef: React.RefObject<HTMLInputElement | null>;
  readonly responseRef: React.RefObject<HTMLInputElement | null>;
  readonly requestText?: string;
  readonly responseText?: string;
  readonly onChange: (value: string) => void;
}

// Función principal del componente
function Card(props: Props) {
  const {
    className,
    type,
    valueRef,
    responseRef,
    requestText,
    responseText,
    onChange,
  } = props; // Desestructuracion

  return (
    <div className={className + (type ? " cardRequest" : " cardResponse")}>
      <div className="card__nav">
        <Nav id={type ? "request" : "response"} />
      </div>
      <div className="card__body">
        <TextBox
          id={type ? "request" : "response"}
          valueRef={valueRef}
          responseRef={responseRef}
          requestText={requestText}
          responseText={responseText}
          onChange={onChange}
        />
      </div>
      <div className="card__options">
        <Options valueRef={valueRef} responseRef={responseRef} />
        {type ? <BtnTraductor /> : ""}
      </div>
    </div>
  );
}

// Exportación del componente por defecto
export default Card;
