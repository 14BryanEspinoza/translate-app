import "@testing-library/jest-dom/vitest";

import { beforeEach } from "vitest";

import { clearTranslationCache } from "@/lib/translation-cache";

beforeEach(() => {
  clearTranslationCache();
  window.localStorage.clear();
  window.history.replaceState({}, "", "/");
  document.documentElement.removeAttribute("data-theme");
  document.documentElement.style.colorScheme = "";
});
