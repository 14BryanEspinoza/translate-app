// Importaciones de estilos
import "./Button.css";

// Interfaz de los props
interface Props {
  readonly text: string;
}

// Función principal del componente
function Button(props: Props) {
  const { text } = props; // Desestructuracion

  return <button className="btn">{text}</button>;
}

// Exportación del componente por defecto
export default Button;
