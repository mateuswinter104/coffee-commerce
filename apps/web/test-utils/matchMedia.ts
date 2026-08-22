import type { Theme } from "@/lib/theme";

type Listener = (event: MediaQueryListEvent) => void;

/**
 * O jsdom não implementa matchMedia. Instala um mock controlável de
 * prefers-color-scheme e devolve um setter que dispara "change" — é assim que
 * o browser avisa a página quando o tema do sistema muda.
 */
export function mockMatchMedia(initial: Theme = "light") {
  let current = initial;
  const listeners = new Set<Listener>();

  const query = {
    get matches() {
      return current === "dark";
    },
    media: "(prefers-color-scheme: dark)",
    onchange: null,
    addEventListener: (_type: string, listener: Listener) => {
      listeners.add(listener);
    },
    removeEventListener: (_type: string, listener: Listener) => {
      listeners.delete(listener);
    },
    addListener: (listener: Listener) => listeners.add(listener),
    removeListener: (listener: Listener) => listeners.delete(listener),
    dispatchEvent: () => true,
  };

  window.matchMedia = jest.fn(() => query) as unknown as typeof window.matchMedia;

  return {
    query,
    /** Quantos listeners continuam registrados (para checar cleanup). */
    listenerCount: () => listeners.size,
    setSystemTheme(next: Theme) {
      current = next;
      listeners.forEach((listener) =>
        listener({ matches: current === "dark" } as MediaQueryListEvent),
      );
    },
  };
}
