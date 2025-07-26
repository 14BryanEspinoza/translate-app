// Importaciones de la imagen
import alfa from "../../assets/Sort_alfa.svg";
// Importaciones de estilos
import "./btnTraductor.css";

// Función principal del componente
function BtnTraductor() {
  return (
    <button className="btnTraductor">
      <img src={alfa} alt="letra alfa" />
      <span>Translate</span>
    </button>
  );
}

// Exportación del componente por defecto
export default BtnTraductor;
