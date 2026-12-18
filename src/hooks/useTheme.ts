import { useCallback, useEffect, useState } from "react";

import {
  applyTheme,
  DEFAULT_THEME,
  readStoredTheme,
  writeStoredTheme,
  type Theme,
} from "@/lib/theme";

export interface UseThemeResult {
  readonly theme: Theme;
  readonly toggleTheme: () => void;
}

export function useTheme(): UseThemeResult {
  const [theme, setTheme] = useState<Theme>(
    () => readStoredTheme() ?? DEFAULT_THEME,
  );

  useEffect(() => {
    applyTheme(theme);
    writeStoredTheme(theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((current) => (current === "dark" ? "light" : "dark"));
  }, []);

  return { theme, toggleTheme };
}
