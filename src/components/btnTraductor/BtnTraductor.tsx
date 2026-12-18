import alfa from "@/assets/Sort_alfa.svg";

interface Props {
  readonly onClick: () => void;
}

function BtnTraductor(props: Props) {
  const { onClick } = props;

  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-accent-soft bg-accent-deep px-4 py-2 text-on-accent transition-colors duration-500 ease-linear hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft"
    >
      <img
        src={alfa}
        alt=""
        aria-hidden="true"
        className="h-4 w-4 object-cover"
      />
      <span className="text-[0.8rem] font-bold">Traducir</span>
    </button>
  );
}

export default BtnTraductor;
