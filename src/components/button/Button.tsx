// Interface For Props
interface Props {
  readonly text: string;
  readonly className?: string;
  readonly onClick?: () => void;
}

// Component Button
function Button(props: Props) {
  // Destructuring
  const { text, className, onClick } = props;

  return (
    <button
      className={`cursor-pointer rounded-lg border-none p-2 text-ink ${
        className ?? ""
      }`}
      onClick={onClick}
    >
      {text}
    </button>
  );
}

// Exportación del componente por defecto
export default Button;
