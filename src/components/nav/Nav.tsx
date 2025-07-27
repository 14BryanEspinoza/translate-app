// Import For React
import { useState } from "react";
// Import For Component
import Button from "../button/Button";
// Import For Img
import left from "../../assets/Horizontal_top_left_main.svg";
// Import For Styles
import "./nav.css";

// Interface For Props
interface Props {
  readonly id: string;
  readonly buttons: { text: string }[];
  readonly onButtonChange: (index: number) => void;
}

// Component
function Nav(props: Props) {
  // Destructuring
  const { id, buttons, onButtonChange } = props;

  // UseState
  const [selectedBtn, setSelectedBtn] = useState(0);

  // Select Button
  const handleClick = (index: number) => {
    setSelectedBtn(index);
    onButtonChange(index);
  };

  return (
    <>
      <ul className="nav">
        <li>{id === "request" ? <Button text="Detect Language" /> : ""}</li>
        {buttons.map((button, index) => (
          <li key={button.text}>
            <Button
              text={button.text}
              className={selectedBtn === index ? "active" : ""}
              onClick={() => handleClick(index)}
            />
          </li>
        ))}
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
