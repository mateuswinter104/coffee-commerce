import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeProvider, useTheme } from "@/components/ThemeProvider";
import { ThemeToggle } from "@/components/ThemeToggle";
import { THEME_STORAGE_KEY } from "@/lib/theme";
import { mockMatchMedia } from "../../test-utils/matchMedia";

function renderToggle() {
  return render(
    <ThemeProvider>
      <ThemeToggle />
    </ThemeProvider>,
  );
}

const currentTheme = () => document.documentElement.getAttribute("data-theme");
const toggleButton = () => screen.getByRole("button", { name: /alternar/i });

describe("ThemeToggle", () => {
  it("expõe um botão com nome acessível", () => {
    mockMatchMedia("light");
    renderToggle();

    expect(toggleButton()).toHaveAttribute("aria-label", "Alternar entre tema claro e escuro");
    expect(toggleButton()).toHaveAttribute("type", "button");
  });

  it("alterna claro → escuro → claro e persiste a escolha", async () => {
    const user = userEvent.setup();
    mockMatchMedia("light");
    renderToggle();

    expect(currentTheme()).toBe("light");

    await user.click(toggleButton());
    expect(currentTheme()).toBe("dark");
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");

    await user.click(toggleButton());
    expect(currentTheme()).toBe("light");
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
  });

  it("monta já no tema salvo, ignorando o sistema", () => {
    mockMatchMedia("light");
    window.localStorage.setItem(THEME_STORAGE_KEY, "dark");

    renderToggle();

    expect(currentTheme()).toBe("dark");
  });

  it("segue o prefers-color-scheme quando não há escolha salva", () => {
    mockMatchMedia("dark");

    renderToggle();

    expect(currentTheme()).toBe("dark");
  });

  it("troca a cada dois cliques a partir do tema do sistema", async () => {
    const user = userEvent.setup();
    mockMatchMedia("dark");
    renderToggle();

    await user.click(toggleButton());
    expect(currentTheme()).toBe("light");
  });

  describe("acompanhando o sistema", () => {
    it("reage a mudança do tema do SO enquanto o usuário não escolheu", () => {
      const media = mockMatchMedia("light");
      renderToggle();

      act(() => media.setSystemTheme("dark"));

      expect(currentTheme()).toBe("dark");
      expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
    });

    it("para de seguir o SO depois de uma escolha explícita", async () => {
      const user = userEvent.setup();
      const media = mockMatchMedia("light");
      renderToggle();

      await user.click(toggleButton()); // escolha: dark
      expect(currentTheme()).toBe("dark");

      act(() => media.setSystemTheme("light"));

      // A escolha da pessoa vale mais que a do sistema.
      expect(currentTheme()).toBe("dark");
    });

    it("desregistra o listener ao desmontar", () => {
      const media = mockMatchMedia("light");
      const { unmount } = renderToggle();

      expect(media.listenerCount()).toBe(1);
      unmount();
      expect(media.listenerCount()).toBe(0);
    });
  });

  it("troca o ícone por CSS, não por estado", () => {
    mockMatchMedia("light");
    const { container } = renderToggle();

    const [sun, moon] = Array.from(container.querySelectorAll("svg"));

    // Os dois ícones estão sempre no HTML: qual aparece é decisão do CSS
    // (data-theme). É isso que faz o HTML do servidor bater com o do cliente.
    expect(sun).toHaveClass("dark:hidden");
    expect(moon).toHaveClass("hidden", "dark:block");
    expect(sun).toHaveAttribute("aria-hidden", "true");
    expect(moon).toHaveAttribute("aria-hidden", "true");
  });
});

describe("useTheme", () => {
  it("dá erro claro quando usado fora do ThemeProvider", () => {
    const consoleError = jest.spyOn(console, "error").mockImplementation(() => {});

    function Orphan() {
      useTheme();
      return null;
    }

    expect(() => render(<Orphan />)).toThrow("useTheme precisa estar dentro de <ThemeProvider>.");

    consoleError.mockRestore();
  });

  it("expõe theme, setTheme e toggleTheme", async () => {
    const user = userEvent.setup();
    mockMatchMedia("light");

    function Probe() {
      const { theme, setTheme } = useTheme();
      return (
        <>
          <span data-testid="theme">{theme}</span>
          <button type="button" onClick={() => setTheme("dark")}>
            escurecer
          </button>
        </>
      );
    }

    render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    );

    expect(screen.getByTestId("theme")).toHaveTextContent("light");

    await user.click(screen.getByRole("button", { name: "escurecer" }));

    expect(screen.getByTestId("theme")).toHaveTextContent("dark");
    expect(currentTheme()).toBe("dark");
  });
});
