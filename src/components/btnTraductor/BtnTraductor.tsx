// Import For Img
import alfa from "../../assets/Sort_alfa.svg";

// Component Btn Translate
function BtnTraductor() {
  return (
    <button className="flex cursor-pointer items-center gap-2 rounded-lg border border-accent-soft bg-accent-deep px-4 py-2 text-ink transition-colors duration-500 ease-linear hover:bg-accent">
      <img src={alfa} alt="letra alfa" className="h-full w-full object-cover" />
      <span className="text-[0.8rem] font-bold">Translate</span>
    </button>
  );
}

// Export For Default
export default BtnTraductor;
