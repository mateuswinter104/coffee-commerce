import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RegisterForm } from "@/components/RegisterForm";
import { makeUser } from "../../test-utils/fixtures";
import { createRouterStub, renderWithProviders } from "../../test-utils/render";

const fetchMock = jest.fn();
global.fetch = fetchMock as unknown as typeof fetch;

function respondWith(body: unknown, { ok = true, status = 201 } = {}) {
  fetchMock.mockResolvedValue({ ok, status, json: async () => body } as Response);
}

async function fillAndSubmit(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText("Nome"), "Ana Souza");
  await user.type(screen.getByLabelText("E-mail"), "ana@cafe.test");
  await user.type(screen.getByLabelText("Senha"), "segredo123");
  await user.type(screen.getByLabelText("Confirmar senha"), "segredo123");
  await user.click(screen.getByRole("button", { name: "Criar conta" }));
}

/** Ordem real das chamadas: refresh() só limpa o cache da rota atual, então
 *  precisa acontecer DEPOIS do push — senão o destino vem do prefetch antigo. */
function calledBefore(first: jest.Mock, second: jest.Mock) {
  return first.mock.invocationCallOrder[0] < second.mock.invocationCallOrder[0];
}

beforeEach(() => {
  fetchMock.mockReset();
});

describe("RegisterForm", () => {
  it("manda os quatro campos, incluindo a confirmação de senha", async () => {
    const user = userEvent.setup();
    respondWith({ user: makeUser() });
    renderWithProviders(<RegisterForm />);

    await fillAndSubmit(user);

    expect(fetchMock).toHaveBeenCalledWith("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Ana Souza",
        email: "ana@cafe.test",
        password: "segredo123",
        password_confirmation: "segredo123",
      }),
    });
  });

  it("entra direto no catálogo depois de criar a conta", async () => {
    const user = userEvent.setup();
    const router = createRouterStub();
    respondWith({ user: makeUser() });
    renderWithProviders(<RegisterForm />, { router });

    await fillAndSubmit(user);

    await waitFor(() => {
      expect(router.refresh).toHaveBeenCalled();
      expect(router.push).toHaveBeenCalledWith("/");
    });

    expect(calledBefore(router.push as jest.Mock, router.refresh as jest.Mock)).toBe(true);
  });

  it("mostra a dica de tamanho mínimo da senha", () => {
    renderWithProviders(<RegisterForm />);

    expect(screen.getByText("Mínimo de 8 caracteres.")).toBeInTheDocument();
  });

  it("mostra erro por campo quando o e-mail já existe", async () => {
    const user = userEvent.setup();
    respondWith(
      { message: "Os dados são inválidos.", errors: { email: ["Este e-mail já está em uso."] } },
      { ok: false, status: 422 },
    );
    const router = createRouterStub();
    renderWithProviders(<RegisterForm />, { router });

    await fillAndSubmit(user);

    expect(await screen.findByText("Este e-mail já está em uso.")).toBeInTheDocument();
    expect(screen.getByLabelText("E-mail")).toHaveAttribute("aria-invalid", "true");
    expect(router.push).not.toHaveBeenCalled();
  });

  it("aponta para o login", () => {
    renderWithProviders(<RegisterForm />);

    expect(screen.getByRole("link", { name: "Entrar" })).toHaveAttribute("href", "/login");
  });
});
