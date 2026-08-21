"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  applyTheme,
  getSystemTheme,
  readStoredTheme,
  resolveTheme,
  storeTheme,
  type Theme,
} from "@/lib/theme";

type ThemeContextValue = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

// useLayoutEffect avisa no console quando roda no SSR; no servidor não há DOM para ajustar.
const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

export function ThemeProvider({ children }: { children: ReactNode }) {
  // Mesma fonte do script inline, então o estado nasce igual ao que já está no DOM.
  const [theme, setThemeState] = useState<Theme>(resolveTheme);
  const [hasUserChoice, setHasUserChoice] = useState(
    () => typeof window !== "undefined" && readStoredTheme() !== null,
  );

  // Reaplica o atributo quando o React remonta em dev e limpa o <html>. No-op em produção.
  useIsomorphicLayoutEffect(() => {
    applyTheme(theme);
  }, [theme]);

  // Sem escolha explícita, o site acompanha o tema do sistema em tempo real.
  useEffect(() => {
    if (hasUserChoice) return;

    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = () => setThemeState(getSystemTheme());

    query.addEventListener("change", handleChange);
    return () => query.removeEventListener("change", handleChange);
  }, [hasUserChoice]);

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next);
    setHasUserChoice(true);
    storeTheme(next);
    applyTheme(next);
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      setTheme,
      toggleTheme: () => setTheme(theme === "dark" ? "light" : "dark"),
    }),
    [theme, setTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme precisa estar dentro de <ThemeProvider>.");
  }

  return context;
}
