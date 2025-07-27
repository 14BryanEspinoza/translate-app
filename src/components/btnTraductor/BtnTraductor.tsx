// Import For Img
import alfa from "../../assets/Sort_alfa.svg";
// Import For Styles
import "./btnTraductor.css";

// Component Btn Translate
function BtnTraductor() {
  return (
    <button className="btnTraductor">
      <img src={alfa} alt="letra alfa" />
      <span>Translate</span>
    </button>
  );
}

// Export For Default
export default BtnTraductor;
