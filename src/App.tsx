// Import For React
import { useState, useEffect } from "react";
// Import For Component
import Card from "./components/card/Card";
// Import For Logo
import logo from "./assets/logo.svg";

// Componente principal
function App() {
  // UseState
  const [requestText, setRequestText] = useState("Hello, how are you?");
  const [responseText, setResponseText] = useState("");
  const [btnIndex, setBtnIndex] = useState(0);

  // UseEffect
  useEffect(() => {
    const traducir = async () => {
      if (!requestText.trim()) {
        setResponseText("");
        return;
      }
      try {
        const langPair = getLangPair(btnIndex);
        const res = await fetch(
          `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
            requestText,
          )}&langpair=${langPair}`,
        );

        const json = await res.json();
        setResponseText(json.responseData.translatedText);
      } catch (error) {
        console.error(error);
      }
    };

    traducir();
  }, [requestText, btnIndex]);

  const handleChangePair = (index: number) => {
    setBtnIndex(index);
  };

  return (
    <>
      {/* Img */}
      <div className="mt-4 text-center">
        <img src={logo} alt="logo" className="h-auto w-[200px] object-cover" />
      </div>
      {/* Card */}
      <div className="flex h-[70vh] w-full items-center justify-center gap-4">
        {/* Component Request */}
        <Card
          type
          requestText={requestText}
          responseText={responseText}
          onChange={setRequestText}
          onButtonChange={handleChangePair}
        />
        {/* Component Response */}
        <Card
          type={false}
          requestText={requestText}
          responseText={responseText}
          onChange={setRequestText}
          onButtonChange={handleChangePair}
        />
      </div>
    </>
  );
}

const getLangPair = (index: number) => {
  if (index === 0) {
    return "en|en";
  } else if (index === 1) {
    return "en|es";
  } else {
    return "en|fr";
  }
};

// Export Component For Default
export default App;
