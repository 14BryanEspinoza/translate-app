// Importaciones de modo estricto, React y ReactDOM
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// Importaciones de estilos
import "@/index.css";
// Importaciones de la aplicación
import App from "@/App.tsx";

// Renderiza la aplicación en el contenedor con el ID "root"
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
