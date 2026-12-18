import { TranslateError } from "@/lib/translate";

const GENERIC_ERROR_MESSAGE =
  "Ocurrió un error inesperado. Inténtalo de nuevo.";

export function getTranslateErrorMessage(error: unknown): string {
  if (!(error instanceof TranslateError)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.code) {
    case "quota":
      return "Se alcanzó el límite de traducciones del servicio. Intenta de nuevo más tarde.";
    case "network":
      return "No se pudo conectar con el servicio de traducción. Revisa tu conexión e inténtalo de nuevo.";
    case "http":
    case "invalid-response":
      return "El servicio de traducción devolvió un error. Inténtalo de nuevo.";
    case "aborted":
      return "";
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}
