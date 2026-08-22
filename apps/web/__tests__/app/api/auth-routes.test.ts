/**
 * @jest-environment node
 */
import { cookies } from "next/headers";
import { ApiError, login, logout, register } from "@/lib/api";
import { POST as loginRoute } from "@/app/api/auth/login/route";
import { POST as logoutRoute } from "@/app/api/auth/logout/route";
import { POST as registerRoute } from "@/app/api/auth/register/route";
import { TOKEN_COOKIE, TOKEN_COOKIE_OPTIONS } from "@/lib/session";
import { makeUser } from "../../../test-utils/fixtures";

jest.mock("next/headers", () => ({ cookies: jest.fn() }));
jest.mock("@/lib/api", () => {
  const actual = jest.requireActual("@/lib/api");
  return {
    ApiError: actual.ApiError,
    login: jest.fn(),
    register: jest.fn(),
    logout: jest.fn(),
  };
});

const cookiesMock = cookies as jest.MockedFunction<typeof cookies>;
const loginMock = login as jest.MockedFunction<typeof login>;
const registerMock = register as jest.MockedFunction<typeof register>;
const logoutMock = logout as jest.MockedFunction<typeof logout>;

function mockCookieStore(token?: string) {
  const store = {
    get: jest.fn((name: string) =>
      name === TOKEN_COOKIE && token ? { name, value: token } : undefined,
    ),
    set: jest.fn(),
    delete: jest.fn(),
  };
  cookiesMock.mockResolvedValue(store as unknown as Awaited<ReturnType<typeof cookies>>);
  return store;
}

function postRequest(body: unknown) {
  return new Request("http://localhost:3000/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe("POST /api/auth/login", () => {
  it("guarda o token no cookie httpOnly e devolve só o usuário", async () => {
    const user = makeUser();
    const store = mockCookieStore();
    loginMock.mockResolvedValue({ user, token: "tok-123" });

    const response = await loginRoute(postRequest({ email: user.email, password: "segredo123" }));
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(payload).toEqual({ user });
    // O token não pode vazar para o JavaScript do browser.
    expect(JSON.stringify(payload)).not.toContain("tok-123");
    expect(store.set).toHaveBeenCalledWith(TOKEN_COOKIE, "tok-123", TOKEN_COOKIE_OPTIONS);
  });

  it("mantém o cookie httpOnly, sameSite lax e com validade", () => {
    // Trava as garantias de segurança: XSS não lê, e POST de outro site não envia.
    expect(TOKEN_COOKIE_OPTIONS.httpOnly).toBe(true);
    expect(TOKEN_COOKIE_OPTIONS.sameSite).toBe("lax");
    expect(TOKEN_COOKIE_OPTIONS.path).toBe("/");
    expect(TOKEN_COOKIE_OPTIONS.maxAge).toBe(60 * 60 * 24 * 7);
  });

  it("repassa status e erros de validação do Laravel", async () => {
    const store = mockCookieStore();
    loginMock.mockRejectedValue(
      new ApiError("Credenciais inválidas.", 422, { email: ["Credenciais inválidas."] }),
    );

    const response = await loginRoute(postRequest({ email: "a@b.c", password: "errada" }));

    expect(response.status).toBe(422);
    await expect(response.json()).resolves.toEqual({
      message: "Credenciais inválidas.",
      errors: { email: ["Credenciais inválidas."] },
    });
    expect(store.set).not.toHaveBeenCalled();
  });

  it("responde 502 quando o Laravel está fora do ar", async () => {
    mockCookieStore();
    loginMock.mockRejectedValue(new TypeError("fetch failed"));

    const response = await loginRoute(postRequest({ email: "a@b.c", password: "x" }));

    expect(response.status).toBe(502);
    await expect(response.json()).resolves.toEqual({
      message: "Não consegui falar com a API. O Laravel está no ar?",
    });
  });

  it("não quebra com corpo que não é JSON", async () => {
    mockCookieStore();
    loginMock.mockRejectedValue(new ApiError("O campo e-mail é obrigatório.", 422, {}));

    const request = new Request("http://localhost:3000/api/auth/login", {
      method: "POST",
      body: "isso não é json",
    });

    const response = await loginRoute(request);

    expect(response.status).toBe(422);
    expect(loginMock).toHaveBeenCalledWith({});
  });
});

describe("POST /api/auth/register", () => {
  it("cria a conta, já loga e responde 201", async () => {
    const user = makeUser();
    const store = mockCookieStore();
    registerMock.mockResolvedValue({ user, token: "tok-novo" });

    const response = await registerRoute(
      postRequest({
        name: user.name,
        email: user.email,
        password: "segredo123",
        password_confirmation: "segredo123",
      }),
    );

    expect(response.status).toBe(201);
    await expect(response.json()).resolves.toEqual({ user });
    expect(store.set).toHaveBeenCalledWith(TOKEN_COOKIE, "tok-novo", TOKEN_COOKIE_OPTIONS);
  });

  it("repassa o 422 de e-mail duplicado", async () => {
    mockCookieStore();
    registerMock.mockRejectedValue(
      new ApiError("Os dados são inválidos.", 422, { email: ["Este e-mail já está em uso."] }),
    );

    const response = await registerRoute(postRequest({ email: "ana@cafe.test" }));

    expect(response.status).toBe(422);
    await expect(response.json()).resolves.toMatchObject({
      errors: { email: ["Este e-mail já está em uso."] },
    });
  });
});

describe("POST /api/auth/logout", () => {
  it("avisa o Laravel e apaga o cookie", async () => {
    const store = mockCookieStore("tok-123");
    logoutMock.mockResolvedValue(undefined);

    const response = await logoutRoute();

    expect(logoutMock).toHaveBeenCalledWith("tok-123");
    expect(store.delete).toHaveBeenCalledWith(TOKEN_COOKIE);
    expect(response.status).toBe(204);
  });

  it("apaga o cookie mesmo se a API falhar", async () => {
    const store = mockCookieStore("tok-velho");
    logoutMock.mockRejectedValue(new ApiError("Unauthenticated.", 401));

    const response = await logoutRoute();

    // O que importa para quem clicou em "Sair" é a sessão local acabar.
    expect(store.delete).toHaveBeenCalledWith(TOKEN_COOKIE);
    expect(response.status).toBe(204);
  });

  it("não chama a API quando já não há sessão", async () => {
    const store = mockCookieStore();

    const response = await logoutRoute();

    expect(logoutMock).not.toHaveBeenCalled();
    expect(store.delete).toHaveBeenCalledWith(TOKEN_COOKIE);
    expect(response.status).toBe(204);
  });
});
