import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { UserMenu } from "@/components/UserMenu";
import { makeUser } from "../../test-utils/fixtures";
import { createRouterStub, renderWithProviders } from "../../test-utils/render";

const fetchMock = jest.fn();
global.fetch = fetchMock as unknown as typeof fetch;

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockResolvedValue({ ok: true, status: 204 } as Response);
});

describe("visitante", () => {
  it("oferece entrar e criar conta", () => {
    renderWithProviders(<UserMenu user={null} />);

    // O ícone solto virou o par entrar/criar conta da navbar.
    expect(screen.getByRole("link", { name: "Entrar" })).toHaveAttribute("href", "/login");
    expect(screen.getByRole("link", { name: "Criar conta" })).toHaveAttribute(
      "href",
      "/registrar",
    );
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});

describe("usuário logado", () => {
  it("mostra o primeiro nome no botão do menu", () => {
    renderWithProviders(<UserMenu user={makeUser()} />);

    const button = screen.getByRole("button", { name: "Conta de Ana Souza" });
    expect(button).toHaveAttribute("aria-haspopup", "menu");
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByText("Ana")).toBeInTheDocument();
  });

  it("abre o menu com nome completo, e-mail e link da conta", async () => {
    const user = userEvent.setup();
    renderWithProviders(<UserMenu user={makeUser()} />);

    expect(screen.queryByRole("menu")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Conta de/ }));

    expect(screen.getByRole("menu")).toBeInTheDocument();
    expect(screen.getByText("ana@cafe.test")).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "Minha conta" })).toHaveAttribute("href", "/conta");
    expect(screen.getByRole("button", { name: /Conta de/ })).toHaveAttribute("aria-expanded", "true");
  });

  it("destaca o selo de admin só para administradores", async () => {
    const user = userEvent.setup();
    const { unmount } = renderWithProviders(<UserMenu user={makeUser({ role: "admin" })} />);

    await user.click(screen.getByRole("button", { name: /Conta de/ }));
    expect(screen.getByText("admin")).toBeInTheDocument();

    unmount();
    renderWithProviders(<UserMenu user={makeUser({ role: "customer" })} />);
    await user.click(screen.getByRole("button", { name: /Conta de/ }));
    expect(screen.queryByText("admin")).not.toBeInTheDocument();
  });

  it("fecha ao apertar Esc", async () => {
    const user = userEvent.setup();
    renderWithProviders(<UserMenu user={makeUser()} />);

    await user.click(screen.getByRole("button", { name: /Conta de/ }));
    await user.keyboard("{Escape}");

    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("fecha ao clicar fora", async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <div>
        <UserMenu user={makeUser()} />
        <button type="button">fora</button>
      </div>,
    );

    await user.click(screen.getByRole("button", { name: /Conta de/ }));
    await user.click(screen.getByRole("button", { name: "fora" }));

    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("sai da conta pela rota do Next e revalida os Server Components", async () => {
    const user = userEvent.setup();
    const router = createRouterStub();
    renderWithProviders(<UserMenu user={makeUser()} />, { router });

    await user.click(screen.getByRole("button", { name: /Conta de/ }));
    await user.click(screen.getByRole("menuitem", { name: "Sair" }));

    expect(fetchMock).toHaveBeenCalledWith("/api/auth/logout", { method: "POST" });

    await waitFor(() => {
      // refresh() faz o Header renderizar de novo, já sem o cookie.
      expect(router.refresh).toHaveBeenCalled();
      expect(router.push).toHaveBeenCalledWith("/");
    });

    // refresh() limpa o cache da rota atual, então tem que vir depois do push.
    const pushOrder = (router.push as jest.Mock).mock.invocationCallOrder[0];
    const refreshOrder = (router.refresh as jest.Mock).mock.invocationCallOrder[0];
    expect(pushOrder).toBeLessThan(refreshOrder);

    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
  });
});
