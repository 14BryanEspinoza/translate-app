// Importaciones de la imagen
import left from "../../assets/Horizontal_top_left_main.svg";
// Importaciones de los componentes
import Button from "../button/Button";
// Importaciones de estilos
import "./nav.css";

type Props = {
  id: string;
};

// Función principal del componente
function Nav(props: Props) {
  const { id } = props;

  return (
    <>
      <ul className="nav">
        <li>{id === "request" ? <Button text="Detect Language" /> : ""}</li>
        <li>
          <Button text="English" />
        </li>
        <li>
          <Button text="Spanish" />
        </li>
        <li>
          <Button text="France" />
        </li>
      </ul>
      <div className="btn">
        <button>
          <img src={left} alt="horizontal top left" />
        </button>
      </div>
    </>
  );
}

// Exportación del componente por defecto
export default Nav;
