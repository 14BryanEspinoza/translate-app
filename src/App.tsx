// Importaciones de React
import { useState, useEffect, useRef } from "react";
// Importaciones de los componentes
import logo from "./assets/logo.svg";
import Card from "./components/card/Card";

// Función principal del componente
function App() {
  const valueRef = useRef<HTMLInputElement>(null);
  const responseRef = useRef<HTMLInputElement>(null);

  const [requestText, setRequestText] = useState("Hello, how are you?");
  const [responseText, setResponseText] = useState("");

  useEffect(() => {
    const traducir = async () => {
      if (!requestText.trim()) {
        setResponseText("");
        return;
      }
      try {
        const res = await fetch(
          `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
            requestText
          )}&langpair=en|es`
        );

        const json = await res.json();
        setResponseText(json.responseData.translatedText);
      } catch (error) {
        console.error(error);
      }
    };

    traducir();
  }, [requestText]);

  return (
    <>
      {/* Componente de la imagen */}
      <div className="img">
        <img src={logo} alt="logo" />
      </div>
      {/* Componente de la tarjeta */}
      <div className="container">
        {/* Componente de petición */}
        <Card
          className="card"
          type
          valueRef={valueRef}
          responseRef={responseRef}
          requestText={requestText}
          responseText={responseText}
          onChange={setRequestText}
        />
        {/* Componente de respuesta */}
        <Card
          className="card"
          type={false}
          valueRef={valueRef}
          responseRef={responseRef}
          requestText={requestText}
          responseText={responseText}
          onChange={setRequestText}
        />
      </div>
    </>
  );
}

// Exportación del componente por defecto
export default App;
