// Import For React
import { useRef } from "react";
// Import For Componentes
import Nav from "../nav/Nav";
import Options from "../options/Options";
import TextBox from "../textBox/TextBox";
import BtnTraductor from "../btnTraductor/BtnTraductor";

// Interface Props
interface Props {
  readonly type?: boolean;
  readonly requestText?: string;
  readonly responseText?: string;
  readonly onChange: (value: string) => void;
  readonly onButtonChange: (index: number) => void;
}

// Component Card
function Card(props: Props) {
  // Destructuring
  const { type, requestText, responseText, onChange, onButtonChange } = props;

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
      className={`max-w-[500px] rounded-2xl border border-line p-4 ${
        type ? "bg-surface" : "bg-canvas"
      }`}
    >
      {/* Nav */}
      <div className="flex items-center justify-between">
        <Nav
          id={type ? "request" : "response"}
          buttons={buttons}
          onButtonChange={handleClick}
        />
      </div>
      {/* TextBox */}
      <div>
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
      <div className="flex items-center justify-between">
        <Options valueRef={valueRef} responseRef={responseRef} />
        {type ? <BtnTraductor /> : ""}
      </div>
    </div>
  );
}

// Export For Default
export default Card;
