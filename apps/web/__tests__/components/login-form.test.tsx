import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LoginForm } from "@/components/LoginForm";
import { makeUser } from "../../test-utils/fixtures";
import { createRouterStub, renderWithProviders } from "../../test-utils/render";

const fetchMock = jest.fn();
global.fetch = fetchMock as unknown as typeof fetch;

function respondWith(body: unknown, { ok = true, status = 200 } = {}) {
  fetchMock.mockResolvedValue({ ok, status, json: async () => body } as Response);
}

async function fillAndSubmit(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText("E-mail"), "ana@cafe.test");
  await user.type(screen.getByLabelText("Senha"), "segredo123");
  await user.click(screen.getByRole("button", { name: "Entrar" }));
}

/** Ordem real das chamadas: refresh() só limpa o cache da rota atual, então
 *  precisa acontecer DEPOIS do push — senão o destino vem do prefetch antigo. */
function calledBefore(first: jest.Mock, second: jest.Mock) {
  return first.mock.invocationCallOrder[0] < second.mock.invocationCallOrder[0];
}

beforeEach(() => {
  fetchMock.mockReset();
});

describe("LoginForm", () => {
  it("envia as credenciais para a rota do Next, não direto para o Laravel", async () => {
    const user = userEvent.setup();
    respondWith({ user: makeUser() });
    renderWithProviders(<LoginForm />);

    await fillAndSubmit(user);

    // Quem guarda o token no cookie httpOnly é o Route Handler.
    expect(fetchMock).toHaveBeenCalledWith("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "ana@cafe.test", password: "segredo123" }),
    });
  });

  it("revalida os Server Components e leva ao catálogo no sucesso", async () => {
    const user = userEvent.setup();
    const router = createRouterStub();
    respondWith({ user: makeUser() });
    renderWithProviders(<LoginForm />, { router });

    await fillAndSubmit(user);

    await waitFor(() => {
      expect(router.refresh).toHaveBeenCalled();
      expect(router.push).toHaveBeenCalledWith("/");
    });

    expect(calledBefore(router.push as jest.Mock, router.refresh as jest.Mock)).toBe(true);
  });

  it("mostra os erros de campo devolvidos pela API", async () => {
    const user = userEvent.setup();
    respondWith(
      { message: "Credenciais inválidas.", errors: { email: ["Credenciais inválidas."] } },
      { ok: false, status: 422 },
    );
    const router = createRouterStub();
    renderWithProviders(<LoginForm />, { router });

    await fillAndSubmit(user);

    expect(await screen.findAllByText("Credenciais inválidas.")).toHaveLength(2); // aviso + campo
    expect(screen.getByLabelText("E-mail")).toHaveAttribute("aria-invalid", "true");
    expect(router.push).not.toHaveBeenCalled();
  });

  it("libera o botão para nova tentativa depois da falha", async () => {
    const user = userEvent.setup();
    respondWith({ message: "Credenciais inválidas." }, { ok: false, status: 422 });
    renderWithProviders(<LoginForm />);

    await fillAndSubmit(user);

    await waitFor(() => expect(screen.getByRole("button", { name: "Entrar" })).toBeEnabled());
  });

  it("cai numa mensagem própria quando a resposta não é JSON", async () => {
    const user = userEvent.setup();
    fetchMock.mockResolvedValue({
      ok: false,
      status: 502,
      json: async () => {
        throw new SyntaxError("Unexpected token");
      },
    } as unknown as Response);
    renderWithProviders(<LoginForm />);

    await fillAndSubmit(user);

    expect(await screen.findByText("Não foi possível entrar.")).toBeInTheDocument();
  });

  it("aponta para o cadastro", () => {
    renderWithProviders(<LoginForm />);

    expect(screen.getByRole("link", { name: "Criar conta" })).toHaveAttribute("href", "/registrar");
  });
});
