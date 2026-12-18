import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import App from "@/App";

function fakeResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as unknown as Response;
}

function translationResponse(translatedText: string): Response {
  return fakeResponse({
    responseStatus: 200,
    responseData: { translatedText },
  });
}

class FakeUtterance {
  text: string;
  lang = "";

  constructor(text: string) {
    this.text = text;
  }
}

const fetchMock = vi.fn();
const writeText = vi.fn<(text: string) => Promise<void>>();
const speak = vi.fn();
const cancel = vi.fn();

async function advance(ms: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}

async function flush() {
  await act(async () => {
    await Promise.resolve();
  });
}

beforeEach(() => {
  vi.useFakeTimers();
  fetchMock.mockReset();
  writeText.mockReset().mockResolvedValue(undefined);
  speak.mockReset();
  cancel.mockReset();

  vi.stubGlobal("fetch", fetchMock);
  vi.stubGlobal("SpeechSynthesisUtterance", FakeUtterance);

  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText },
  });
  Object.defineProperty(window, "speechSynthesis", {
    configurable: true,
    value: { speak, cancel },
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

function renderApp() {
  render(<App />);

  return {
    sourceSelect: screen.getByLabelText("Idioma de origen"),
    targetSelect: screen.getByLabelText("Idioma de destino"),
    input: screen.getByLabelText("Texto a traducir"),
    output: screen.getByLabelText("Texto traducido"),
  };
}

describe("App", () => {
  it("renders the landmarks, labels and language catalog", () => {
    fetchMock.mockReturnValue(new Promise(() => {}));

    render(<App />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Traductor de idiomas",
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole("main")).toBeInTheDocument();
    expect(screen.getByAltText("TranslateApp")).toBeInTheDocument();

    const footer = screen.getByRole("contentinfo");
    expect(footer).toHaveTextContent("API pública de MyMemory");
    expect(footer).toHaveTextContent("Bryan Espinoza");
    expect(screen.getByRole("link", { name: "MyMemory" })).toHaveAttribute(
      "href",
      "https://mymemory.translated.net/",
    );

    const sourceSelect = screen.getByLabelText("Idioma de origen");
    const targetSelect = screen.getByLabelText("Idioma de destino");

    expect(sourceSelect).toHaveValue("en");
    expect(targetSelect).toHaveValue("es");
    expect(sourceSelect.querySelectorAll("option")).toHaveLength(15);
    expect(targetSelect.querySelectorAll("option")).toHaveLength(15);

    expect(screen.getByLabelText("Texto a traducir")).toHaveValue(
      "Hello, how are you?",
    );
    expect(screen.getByLabelText("Texto traducido")).toHaveAttribute(
      "readonly",
    );
    expect(
      screen.getByRole("button", { name: "Intercambiar idiomas" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Traducir" }),
    ).toBeInTheDocument();
    expect(screen.getByText("19 / 500")).toBeInTheDocument();
  });

  it("translates the default text after the debounce window", async () => {
    fetchMock.mockResolvedValue(translationResponse("¡Hola, cómo estás!"));

    const { output } = renderApp();

    expect(output).toHaveValue("");
    expect(fetchMock).not.toHaveBeenCalled();

    await advance(400);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [requestUrl] = fetchMock.mock.calls[0] as [string];
    expect(requestUrl).toContain("q=Hello%2C%20how%20are%20you%3F");
    expect(requestUrl).toContain("langpair=en|es");
    expect(output).toHaveValue("¡Hola, cómo estás!");
    expect(output).toHaveAttribute("lang", "es");
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("flushes the debounce when Traducir is clicked", async () => {
    fetchMock.mockResolvedValue(translationResponse("inicial"));

    const { input, output } = renderApp();
    await advance(400);
    fetchMock.mockClear();
    fetchMock.mockResolvedValue(translationResponse("Good morning"));

    fireEvent.change(input, { target: { value: "Buenos días" } });
    expect(screen.getByText("11 / 500")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Traduciendo…");

    fireEvent.click(screen.getByRole("button", { name: "Traducir" }));
    await flush();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [requestUrl] = fetchMock.mock.calls[0] as [string];
    expect(requestUrl).toContain("q=Buenos%20d%C3%ADas");
    expect(output).toHaveValue("Good morning");

    await advance(800);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("announces an error, links it to the output and retries", async () => {
    fetchMock
      .mockResolvedValueOnce(fakeResponse({}, 500))
      .mockResolvedValueOnce(translationResponse("¡Hola!"));

    const { output } = renderApp();
    await advance(400);

    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent(
      "El servicio de traducción devolvió un error. Inténtalo de nuevo.",
    );
    expect(alert.querySelector("#response-error")).not.toBeNull();
    expect(output).toHaveAttribute("aria-invalid", "true");
    expect(output).toHaveAttribute("aria-describedby", "response-error");
    expect(output).toHaveValue("");

    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    await flush();

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(output).toHaveValue("¡Hola!");
    expect(output).not.toHaveAttribute("aria-invalid");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("swaps languages and moves the translation into the input", async () => {
    fetchMock.mockResolvedValue(translationResponse("¡Hola, cómo estás!"));

    const { sourceSelect, targetSelect, input, output } = renderApp();
    await advance(400);

    fetchMock.mockClear();
    fetchMock.mockResolvedValue(translationResponse("Hello, how are you?"));

    fireEvent.click(
      screen.getByRole("button", { name: "Intercambiar idiomas" }),
    );

    expect(sourceSelect).toHaveValue("es");
    expect(targetSelect).toHaveValue("en");
    expect(input).toHaveValue("¡Hola, cómo estás!");

    await advance(400);

    const [requestUrl] = fetchMock.mock.calls[0] as [string];
    expect(requestUrl).toContain("langpair=es|en");
    expect(output).toHaveValue("Hello, how are you?");
    expect(output).toHaveAttribute("lang", "en");
  });

  it("copies the translation and clears the feedback after a moment", async () => {
    fetchMock.mockResolvedValue(translationResponse("¡Hola!"));

    renderApp();
    await advance(400);

    fireEvent.click(screen.getByRole("button", { name: "Copiar traducción" }));
    await flush();

    expect(writeText).toHaveBeenCalledWith("¡Hola!");
    expect(screen.getByText("Copiado")).toBeInTheDocument();

    await advance(2000);

    expect(screen.queryByText("Copiado")).not.toBeInTheDocument();
  });

  it("reports a clipboard failure", async () => {
    fetchMock.mockResolvedValue(translationResponse("¡Hola!"));
    writeText.mockRejectedValueOnce(new Error("denied"));

    renderApp();
    await advance(400);

    fireEvent.click(screen.getByRole("button", { name: "Copiar traducción" }));
    await flush();

    expect(screen.getByText("No se pudo copiar")).toBeInTheDocument();
  });

  it("disables copy and listen when there is no text", async () => {
    fetchMock.mockResolvedValue(translationResponse(""));

    const { input } = renderApp();
    await advance(400);

    expect(
      screen.getByRole("button", { name: "Copiar traducción" }),
    ).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "Escuchar traducción" }),
    ).toBeDisabled();

    fireEvent.change(input, { target: { value: "" } });

    expect(
      screen.getByRole("button", { name: "Copiar texto original" }),
    ).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "Escuchar texto original" }),
    ).toBeDisabled();
  });

  it("speaks the text with the language of its panel", async () => {
    fetchMock.mockResolvedValue(translationResponse("¡Hola!"));

    renderApp();
    await advance(400);

    fireEvent.click(
      screen.getByRole("button", { name: "Escuchar traducción" }),
    );

    expect(cancel).toHaveBeenCalledTimes(1);
    expect(speak).toHaveBeenCalledTimes(1);
    const translationUtterance = speak.mock.calls[0]?.[0] as FakeUtterance;
    expect(translationUtterance).toBeInstanceOf(FakeUtterance);
    expect(translationUtterance.text).toBe("¡Hola!");
    expect(translationUtterance.lang).toBe("es");

    fireEvent.click(
      screen.getByRole("button", { name: "Escuchar texto original" }),
    );

    const sourceUtterance = speak.mock.calls[1]?.[0] as FakeUtterance;
    expect(sourceUtterance.text).toBe("Hello, how are you?");
    expect(sourceUtterance.lang).toBe("en");
  });

  it("stops an active reading and clears the stop control", async () => {
    fetchMock.mockResolvedValue(translationResponse("¡Hola!"));

    renderApp();
    await advance(400);

    fireEvent.click(
      screen.getByRole("button", { name: "Escuchar traducción" }),
    );
    expect(
      screen.getByRole("button", { name: "Detener lectura de traducción" }),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: "Detener lectura de traducción" }),
    );

    expect(cancel).toHaveBeenCalledTimes(2);
    expect(
      screen.queryByRole("button", {
        name: "Detener lectura de traducción",
      }),
    ).not.toBeInTheDocument();
  });

  it("toggles the theme and persists the choice", async () => {
    fetchMock.mockReturnValue(new Promise(() => {}));

    render(<App />);

    const toggle = screen.getByRole("button", { name: "Tema claro" });
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(document.documentElement.style.colorScheme).toBe("dark");

    fireEvent.click(toggle);

    expect(toggle).toHaveAttribute("aria-pressed", "true");
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(document.documentElement.style.colorScheme).toBe("light");
    expect(window.localStorage.getItem("translate-app:theme")).toBe("light");
  });

  it("restores a stored light theme on mount", () => {
    fetchMock.mockReturnValue(new Promise(() => {}));
    window.localStorage.setItem("translate-app:theme", "light");

    render(<App />);

    expect(document.documentElement.dataset.theme).toBe("light");
    expect(screen.getByRole("button", { name: "Tema claro" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("records translations in history and restores a previous one", async () => {
    fetchMock.mockResolvedValue(translationResponse("¡Hola, cómo estás!"));

    const { input, output } = renderApp();
    await advance(400);

    expect(
      screen.getByRole("button", { name: "Limpiar historial" }),
    ).toBeEnabled();
    expect(
      screen.getByRole("button", {
        name: /Restaurar traducción: Hello, how are you\?/,
      }),
    ).toBeInTheDocument();
    expect(
      JSON.parse(window.localStorage.getItem("translate-app:history") ?? "[]"),
    ).toEqual([
      expect.objectContaining({
        text: "Hello, how are you?",
        translatedText: "¡Hola, cómo estás!",
        source: "en",
        target: "es",
      }),
    ]);

    fireEvent.change(input, { target: { value: "Buenos días" } });
    fetchMock.mockResolvedValue(translationResponse("Good morning"));
    await advance(400);
    expect(output).toHaveValue("Good morning");

    fireEvent.click(
      screen.getByRole("button", {
        name: /Restaurar traducción: Hello, how are you\?/,
      }),
    );

    expect(input).toHaveValue("Hello, how are you?");
    expect(output).toHaveValue("¡Hola, cómo estás!");
  });

  it("removes individual history entries and clears them all", async () => {
    fetchMock.mockResolvedValue(translationResponse("¡Hola!"));

    const { input } = renderApp();
    await advance(400);

    fireEvent.change(input, { target: { value: "Buenos días" } });
    fetchMock.mockResolvedValue(translationResponse("Good morning"));
    await advance(400);

    fireEvent.click(
      screen.getByRole("button", {
        name: "Borrar traducción: Hello, how are you?",
      }),
    );
    expect(
      screen.queryByRole("button", {
        name: /Restaurar traducción: Hello, how are you\?/,
      }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", {
        name: /Restaurar traducción: Buenos días/,
      }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Limpiar historial" }));

    expect(
      screen.getByText("Aún no hay traducciones recientes."),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Limpiar historial" }),
    ).toBeDisabled();
    expect(window.localStorage.getItem("translate-app:history")).toBe("[]");
  });

  it("restores history from localStorage on mount", () => {
    fetchMock.mockReturnValue(new Promise(() => {}));
    window.localStorage.setItem(
      "translate-app:history",
      JSON.stringify([
        {
          id: JSON.stringify(["Saved", "en", "es"]),
          text: "Saved",
          translatedText: "Guardado",
          source: "en",
          target: "es",
          createdAt: 1,
        },
      ]),
    );

    render(<App />);

    expect(
      screen.getByRole("button", { name: /Restaurar traducción: Saved/ }),
    ).toBeInTheDocument();
  });
});
