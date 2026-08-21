export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "theme";

/**
 * Tema renderizado no servidor, antes do script inline corrigir o DOM.
 * Escuro porque é para ele que o visual foi desenhado — é o que aparece
 * quando o JavaScript não roda.
 */
export const DEFAULT_THEME: Theme = "dark";

export function isTheme(value: unknown): value is Theme {
  return value === "light" || value === "dark";
}

/** Preferência salva pelo usuário — `null` quando ele nunca escolheu. */
export function readStoredTheme(): Theme | null {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isTheme(stored) ? stored : null;
  } catch {
    return null;
  }
}

export function storeTheme(theme: Theme): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // localStorage indisponível (modo privado, storage bloqueado): segue sem persistir.
  }
}

export function getSystemTheme(): Theme {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/** Mesma regra do script inline: escolha salva primeiro, senão o tema do sistema. */
export function resolveTheme(): Theme {
  if (typeof window === "undefined") return DEFAULT_THEME;
  return readStoredTheme() ?? getSystemTheme();
}

export function applyTheme(theme: Theme): void {
  document.documentElement.setAttribute("data-theme", theme);
}

/**
 * Roda de forma síncrona durante o parse do HTML, antes da primeira pintura,
 * para o tema certo já entrar na tela sem flash.
 */
export const themeInitScript = `(function(){try{var s=localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY,
)});var t=s==="light"||s==="dark"?s:matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;
