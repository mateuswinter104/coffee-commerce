import {
  DEFAULT_THEME,
  THEME_STORAGE_KEY,
  applyTheme,
  getSystemTheme,
  isTheme,
  readStoredTheme,
  resolveTheme,
  storeTheme,
  themeInitScript,
} from "@/lib/theme";
import { mockMatchMedia } from "../../test-utils/matchMedia";

/** Simula localStorage bloqueado (aba anônima, cookies de terceiros barrados). */
function blockStorage() {
  const boom = () => {
    throw new Error("SecurityError: storage bloqueado");
  };
  jest.spyOn(Storage.prototype, "getItem").mockImplementation(boom);
  jest.spyOn(Storage.prototype, "setItem").mockImplementation(boom);
}

afterEach(() => {
  jest.restoreAllMocks();
});

describe("isTheme", () => {
  it("aceita apenas light e dark", () => {
    expect(isTheme("light")).toBe(true);
    expect(isTheme("dark")).toBe(true);
    expect(isTheme("blue")).toBe(false);
    expect(isTheme(null)).toBe(false);
    expect(isTheme(undefined)).toBe(false);
  });
});

describe("readStoredTheme", () => {
  it("devolve a preferência salva", () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, "dark");
    expect(readStoredTheme()).toBe("dark");
  });

  it("devolve null quando nunca foi escolhida", () => {
    expect(readStoredTheme()).toBeNull();
  });

  it("descarta valor inválido guardado por engano", () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, "blue");
    expect(readStoredTheme()).toBeNull();
  });

  it("não propaga erro quando o storage está bloqueado", () => {
    blockStorage();
    expect(readStoredTheme()).toBeNull();
  });
});

describe("storeTheme", () => {
  it("grava a escolha", () => {
    storeTheme("dark");
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
  });

  it("engole o erro quando o storage está bloqueado", () => {
    blockStorage();
    expect(() => storeTheme("dark")).not.toThrow();
  });
});

describe("getSystemTheme", () => {
  it("segue o prefers-color-scheme", () => {
    mockMatchMedia("dark");
    expect(getSystemTheme()).toBe("dark");

    mockMatchMedia("light");
    expect(getSystemTheme()).toBe("light");
  });
});

describe("resolveTheme", () => {
  it("dá prioridade à escolha salva sobre o sistema", () => {
    mockMatchMedia("dark");
    window.localStorage.setItem(THEME_STORAGE_KEY, "light");
    expect(resolveTheme()).toBe("light");
  });

  it("cai no tema do sistema quando não há escolha", () => {
    mockMatchMedia("dark");
    expect(resolveTheme()).toBe("dark");
  });
});

describe("applyTheme", () => {
  it("escreve data-theme no <html>", () => {
    applyTheme("dark");
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");

    applyTheme("light");
    expect(document.documentElement).toHaveAttribute("data-theme", "light");
  });
});

describe("themeInitScript", () => {
  // O script roda durante o parse do HTML, antes da primeira pintura. É ele
  // que evita o flash de tema errado — por isso é executado de verdade aqui.
  const run = () => new Function(themeInitScript)();

  it("aplica a preferência salva", () => {
    mockMatchMedia("light");
    window.localStorage.setItem(THEME_STORAGE_KEY, "dark");

    run();

    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
  });

  it("usa o tema do sistema quando não há preferência", () => {
    mockMatchMedia("dark");

    run();

    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
  });

  it("ignora valor inválido no storage e cai no sistema", () => {
    mockMatchMedia("dark");
    window.localStorage.setItem(THEME_STORAGE_KEY, "roxo");

    run();

    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
  });

  it("não quebra a página quando o storage está bloqueado", () => {
    mockMatchMedia("light");
    blockStorage();

    expect(run).not.toThrow();
  });

  it("chega à mesma conclusão que resolveTheme", () => {
    mockMatchMedia("dark");
    window.localStorage.setItem(THEME_STORAGE_KEY, "light");

    run();

    expect(document.documentElement.getAttribute("data-theme")).toBe(resolveTheme());
  });
});

describe("DEFAULT_THEME", () => {
  it("é o tema que o servidor renderiza antes do script rodar", () => {
    // Escuro: é para ele que o visual foi desenhado, e é o que aparece
    // quando o script inline não roda.
    expect(DEFAULT_THEME).toBe("dark");
  });
});
