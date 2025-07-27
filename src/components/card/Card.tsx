// Import For React
import { useRef } from "react";
// Import For Componentes
import Nav from "../nav/Nav";
import Options from "../options/Options";
import TextBox from "../textBox/TextBox";
import BtnTraductor from "../btnTraductor/BtnTraductor";
// Import For Styles
import "./card.css";

// Interface Props
interface Props {
  readonly className?: string;
  readonly type?: boolean;
  readonly requestText?: string;
  readonly responseText?: string;
  readonly onChange: (value: string) => void;
  readonly onButtonChange: (index: number) => void;
}

// Component Card
function Card(props: Props) {
  // Destructuring
  const {
    className,
    type,
    requestText,
    responseText,
    onChange,
    onButtonChange,
  } = props;

  // UseRef
  const valueRef = useRef<HTMLInputElement>(null);
  const responseRef = useRef<HTMLInputElement>(null);

  // Btn
  const buttons = [
    { text: "English" },
    { text: "Spanish" },
    { text: "France" },
  ];

  // Select Button
  const handleClick = (index: number) => {
    onButtonChange(index);
  };

  return (
    <div
      className={`${className} ${type ? "card__request" : "card__response"}`}
    >
      {/* Nav */}
      <div className="card__nav">
        <Nav
          id={type ? "request" : "response"}
          buttons={buttons}
          onButtonChange={handleClick}
        />
      </div>
      {/* TextBox */}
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
      {/* Options */}
      <div className="card__options">
        <Options valueRef={valueRef} responseRef={responseRef} />
        {type ? <BtnTraductor /> : ""}
      </div>
    </div>
  );
}

// Export For Default
export default Card;
