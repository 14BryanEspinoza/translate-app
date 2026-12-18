import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { MAX_INPUT_LENGTH, useTranslation } from "@/hooks/useTranslation";
import { TranslateError, translateText } from "@/lib/translate";

vi.mock("@/lib/translate", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../lib/translate")>();

  return { ...actual, translateText: vi.fn() };
});

const translateMock = vi.mocked(translateText);

interface Deferred<T> {
  promise: Promise<T>;
  resolve: (value: T) => void;
  reject: (reason?: unknown) => void;
}

function deferred<T>(): Deferred<T> {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });

  return { promise, resolve, reject };
}

async function advance(ms: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}

beforeEach(() => {
  vi.useFakeTimers();
  translateMock.mockReset();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("useTranslation", () => {
  it("starts from the default languages and debounces the initial translation", async () => {
    const request = deferred<string>();
    translateMock.mockReturnValue(request.promise);

    const { result } = renderHook(() => useTranslation());

    expect(result.current.source).toBe("en");
    expect(result.current.target).toBe("es");
    expect(result.current.inputText).toBe("Hello, how are you?");
    expect(result.current.status).toBe("loading");
    expect(translateMock).not.toHaveBeenCalled();

    await advance(399);
    expect(translateMock).not.toHaveBeenCalled();

    await advance(1);
    expect(translateMock).toHaveBeenCalledTimes(1);
    expect(translateMock).toHaveBeenCalledWith(
      expect.objectContaining({
        text: "Hello, how are you?",
        source: "en",
        target: "es",
      }),
    );

    await act(async () => {
      request.resolve("¡Hola, cómo estás!");
      await request.promise;
    });

    expect(result.current.status).toBe("success");
    expect(result.current.translatedText).toBe("¡Hola, cómo estás!");
    expect(result.current.errorMessage).toBeNull();
  });

  it("waits for the debounce window before requesting new input", async () => {
    translateMock.mockResolvedValue("inicial");

    const { result } = renderHook(() => useTranslation());

    await advance(400);
    expect(result.current.translatedText).toBe("inicial");
    translateMock.mockClear();

    act(() => {
      result.current.setInputText("Buenos días");
    });

    expect(result.current.status).toBe("loading");
    expect(result.current.translatedText).toBe("");

    await advance(399);
    expect(translateMock).not.toHaveBeenCalled();

    translateMock.mockResolvedValue("Good morning");
    await advance(1);

    expect(translateMock).toHaveBeenCalledTimes(1);
    expect(translateMock).toHaveBeenCalledWith(
      expect.objectContaining({ text: "Buenos días" }),
    );
    expect(result.current.translatedText).toBe("Good morning");
    expect(result.current.status).toBe("success");
  });

  it("clears the result when the input becomes empty", async () => {
    translateMock.mockResolvedValue("inicial");

    const { result } = renderHook(() => useTranslation());
    await advance(400);
    expect(result.current.status).toBe("success");
    translateMock.mockClear();

    act(() => {
      result.current.setInputText("   ");
    });

    expect(result.current.status).toBe("idle");
    expect(result.current.translatedText).toBe("");
    expect(result.current.errorMessage).toBeNull();

    await advance(800);
    expect(translateMock).not.toHaveBeenCalled();
  });

  it("copies the text without a request when both languages match", async () => {
    translateMock.mockResolvedValue("inicial");

    const { result } = renderHook(() => useTranslation());
    await advance(400);
    translateMock.mockClear();

    act(() => {
      result.current.setSource("es");
      result.current.setTarget("es");
    });

    expect(result.current.status).toBe("success");
    expect(result.current.translatedText).toBe("Hello, how are you?");

    await advance(800);
    expect(translateMock).not.toHaveBeenCalled();
  });

  it("swaps languages and moves the translation into the input", async () => {
    translateMock.mockResolvedValue("¡Hola, cómo estás!");

    const { result } = renderHook(() => useTranslation());
    await advance(400);
    expect(result.current.translatedText).toBe("¡Hola, cómo estás!");

    act(() => {
      result.current.swap();
    });

    expect(result.current.source).toBe("es");
    expect(result.current.target).toBe("en");
    expect(result.current.inputText).toBe("¡Hola, cómo estás!");

    translateMock.mockResolvedValue("Hello, how are you?");
    await advance(400);

    expect(translateMock).toHaveBeenLastCalledWith(
      expect.objectContaining({
        text: "¡Hola, cómo estás!",
        source: "es",
        target: "en",
      }),
    );
    expect(result.current.translatedText).toBe("Hello, how are you?");
  });

  it("truncates swapped text to the maximum input length", async () => {
    translateMock.mockResolvedValue("a".repeat(MAX_INPUT_LENGTH + 50));

    const { result } = renderHook(() => useTranslation());
    await advance(400);

    act(() => {
      result.current.swap();
    });

    expect(result.current.inputText).toHaveLength(MAX_INPUT_LENGTH);
  });

  it("exposes an error message and recovers on retry", async () => {
    translateMock.mockRejectedValueOnce(
      new TranslateError("offline", { code: "network" }),
    );

    const { result } = renderHook(() => useTranslation());
    await advance(400);

    expect(result.current.status).toBe("error");
    expect(result.current.translatedText).toBe("");
    expect(result.current.errorMessage).toBe(
      "No se pudo conectar con el servicio de traducción. Revisa tu conexión e inténtalo de nuevo.",
    );

    translateMock.mockResolvedValueOnce("¡Hola!");
    await act(async () => {
      result.current.retry();
      await Promise.resolve();
    });

    expect(translateMock).toHaveBeenCalledTimes(2);
    expect(result.current.status).toBe("success");
    expect(result.current.translatedText).toBe("¡Hola!");
    expect(result.current.errorMessage).toBeNull();
  });

  it("translates immediately when translateNow is called during the debounce", async () => {
    translateMock.mockResolvedValue("inicial");

    const { result } = renderHook(() => useTranslation());
    await advance(400);
    translateMock.mockClear();

    act(() => {
      result.current.setInputText("Ahora");
    });

    translateMock.mockResolvedValue("Now");
    await act(async () => {
      result.current.translateNow();
      await Promise.resolve();
    });

    expect(translateMock).toHaveBeenCalledTimes(1);
    expect(translateMock).toHaveBeenCalledWith(
      expect.objectContaining({ text: "Ahora" }),
    );
    expect(result.current.translatedText).toBe("Now");

    await advance(800);
    expect(translateMock).toHaveBeenCalledTimes(1);
  });

  it("aborts the previous request and ignores its stale response", async () => {
    const first = deferred<string>();
    const second = deferred<string>();
    translateMock.mockReturnValueOnce(first.promise);

    const { result } = renderHook(() => useTranslation());

    await advance(400);
    expect(translateMock).toHaveBeenCalledTimes(1);
    const firstSignal = translateMock.mock.calls[0]?.[0]?.signal;
    expect(firstSignal?.aborted).toBe(false);

    translateMock.mockReturnValueOnce(second.promise);
    act(() => {
      result.current.setInputText("Texto nuevo");
    });

    expect(firstSignal?.aborted).toBe(true);

    await advance(400);
    expect(translateMock).toHaveBeenCalledTimes(2);

    await act(async () => {
      first.resolve("respuesta vieja");
      await first.promise;
    });
    expect(result.current.translatedText).toBe("");

    await act(async () => {
      second.resolve("respuesta nueva");
      await second.promise;
    });
    expect(result.current.translatedText).toBe("respuesta nueva");
    expect(result.current.status).toBe("success");
  });

  it("reuses a cached translation without another request", async () => {
    translateMock.mockResolvedValue("inicial");

    const { result } = renderHook(() => useTranslation());
    await advance(400);
    expect(translateMock).toHaveBeenCalledTimes(1);
    translateMock.mockClear();

    act(() => {
      result.current.setInputText("Otro texto");
    });
    await advance(400);
    expect(translateMock).toHaveBeenCalledTimes(1);

    translateMock.mockResolvedValue("inicial");
    act(() => {
      result.current.setInputText("Hello, how are you?");
    });
    await advance(400);

    expect(translateMock).toHaveBeenCalledTimes(1);
    expect(result.current.translatedText).toBe("inicial");
    expect(result.current.status).toBe("success");
  });

  it("initializes languages from the URL query and persists them", async () => {
    window.history.replaceState({}, "", "/?from=fr&to=de");
    translateMock.mockResolvedValue("Buenos días");

    const { result } = renderHook(() => useTranslation());

    expect(result.current.source).toBe("fr");
    expect(result.current.target).toBe("de");
    expect(window.localStorage.getItem("translate-app:languages")).toBe(
      JSON.stringify({ source: "fr", target: "de" }),
    );
    expect(window.location.search).toBe("?from=fr&to=de");

    act(() => {
      result.current.setTarget("it");
    });
    expect(window.location.search).toBe("?from=fr&to=it");
    expect(window.localStorage.getItem("translate-app:languages")).toBe(
      JSON.stringify({ source: "fr", target: "it" }),
    );
  });

  it("restores stored languages when the URL has none", async () => {
    window.localStorage.setItem(
      "translate-app:languages",
      JSON.stringify({ source: "pt", target: "ja" }),
    );
    translateMock.mockResolvedValue("traducción");

    const { result } = renderHook(() => useTranslation());

    expect(result.current.source).toBe("pt");
    expect(result.current.target).toBe("ja");
    expect(window.location.search).toBe("?from=pt&to=ja");
  });

  it("lets valid URL parameters win over stored languages", async () => {
    window.history.replaceState({}, "", "/?from=fr&to=xx");
    window.localStorage.setItem(
      "translate-app:languages",
      JSON.stringify({ source: "pt", target: "ja" }),
    );
    translateMock.mockResolvedValue("traducción");

    const { result } = renderHook(() => useTranslation());

    expect(result.current.source).toBe("fr");
    expect(result.current.target).toBe("ja");
  });

  it("rejects unknown language codes from the selects", async () => {
    translateMock.mockResolvedValue("inicial");

    const { result } = renderHook(() => useTranslation());
    await advance(400);

    act(() => {
      result.current.setSource("xx");
      result.current.setTarget("yy");
    });

    expect(result.current.source).toBe("en");
    expect(result.current.target).toBe("es");
  });

  it("cancels the pending debounce on unmount", async () => {
    translateMock.mockResolvedValue("inicial");

    const { unmount } = renderHook(() => useTranslation());
    unmount();

    await advance(800);
    expect(translateMock).not.toHaveBeenCalled();
  });
});
