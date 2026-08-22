import {
  ApiError,
  formatPrice,
  getCategories,
  getProduct,
  getProducts,
  login,
  logout,
  me,
  register,
  roastLabel,
} from "@/lib/api";
import { category, makeProduct, makeUser } from "../../test-utils/fixtures";

// Mesma expressão do módulo: o .env.local é carregado pelo next/jest.
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api";

const fetchMock = jest.fn();
global.fetch = fetchMock as unknown as typeof fetch;

/** Resposta de sucesso com corpo JSON. */
function jsonResponse(body: unknown, status = 200) {
  return {
    ok: true,
    status,
    json: async () => body,
  } as unknown as Response;
}

/** Resposta de erro; `body` null simula corpo que não é JSON. */
function errorResponse(status: number, body: unknown = null) {
  return {
    ok: false,
    status,
    json: async () => {
      if (body === null) throw new SyntaxError("Unexpected token < in JSON");
      return body;
    },
  } as unknown as Response;
}

/** Argumentos da última chamada ao fetch: [url, init]. */
function lastCall() {
  const [url, init] = fetchMock.mock.calls.at(-1) as [string, RequestInit];
  return { url, init, headers: init.headers as Record<string, string> };
}

beforeEach(() => {
  fetchMock.mockReset();
});

describe("catálogo", () => {
  it("busca produtos sem filtro e desliga o cache", async () => {
    const payload = { data: [makeProduct()], meta: { current_page: 1, last_page: 1, per_page: 12, total: 1 } };
    fetchMock.mockResolvedValue(jsonResponse(payload));

    await expect(getProducts()).resolves.toEqual(payload);

    const { url, init, headers } = lastCall();
    expect(url).toBe(`${API_URL}/products`);
    expect(init.method).toBe("GET");
    // O catálogo muda no Laravel; cachear serviria página velha.
    expect(init.cache).toBe("no-store");
    expect(headers.Accept).toBe("application/json");
    expect(headers.Authorization).toBeUndefined();
  });

  it("escapa os filtros na query string", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ data: [], meta: {} }));

    await getProducts({ category: ["café especial"] });

    // O Laravel só lê vários valores em chave[]; o encode do colchete e do
    // acento é do URLSearchParams.
    expect(lastCall().url).toBe(`${API_URL}/products?category%5B%5D=caf%C3%A9+especial`);
  });

  it("manda cada valor de um filtro múltiplo separado", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ data: [], meta: {} }));

    await getProducts({ roast: ["light", "dark"], inStock: true });

    expect(lastCall().url).toBe(
      `${API_URL}/products?roast%5B%5D=light&roast%5B%5D=dark&in_stock=1`,
    );
  });

  it("omite o que já é padrão do servidor", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ data: [], meta: {} }));

    // "featured" é a ordenação padrão e 1 é a primeira página: mandar as duas
    // só sujaria a URL.
    await getProducts({ sort: "featured", page: 1 });

    expect(lastCall().url).toBe(`${API_URL}/products`);
  });

  it("desembrulha o data de categorias e de produto", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ data: [category] }));
    await expect(getCategories()).resolves.toEqual([category]);

    const product = makeProduct();
    fetchMock.mockResolvedValueOnce(jsonResponse({ data: product }));
    await expect(getProduct("bourbon-amarelo")).resolves.toEqual(product);
    expect(lastCall().url).toBe(`${API_URL}/products/bourbon-amarelo`);
  });
});

describe("erros", () => {
  it("transforma 422 do Laravel em ApiError com os erros de campo", async () => {
    fetchMock.mockResolvedValue(
      errorResponse(422, {
        message: "Credenciais inválidas.",
        errors: { email: ["Credenciais inválidas."] },
      }),
    );

    const error = await login({ email: "a@b.c", password: "errada" }).catch((e) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(422);
    expect(error.message).toBe("Credenciais inválidas.");
    expect(error.errors.email).toEqual(["Credenciais inválidas."]);
  });

  it("usa mensagem genérica quando a resposta não é JSON", async () => {
    fetchMock.mockResolvedValue(errorResponse(500));

    const error = await getProducts().catch((e) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(500);
    expect(error.message).toBe("Falha na API (500): /products");
    expect(error.errors).toEqual({});
  });
});

describe("autenticação", () => {
  it("envia login como POST com corpo JSON", async () => {
    const payload = { user: makeUser(), token: "tok-123" };
    fetchMock.mockResolvedValue(jsonResponse(payload));

    await expect(login({ email: "ana@cafe.test", password: "segredo123" })).resolves.toEqual(payload);

    const { url, init, headers } = lastCall();
    expect(url).toBe(`${API_URL}/auth/login`);
    expect(init.method).toBe("POST");
    expect(headers["Content-Type"]).toBe("application/json");
    expect(JSON.parse(init.body as string)).toEqual({
      email: "ana@cafe.test",
      password: "segredo123",
    });
  });

  it("envia o cadastro com confirmação de senha", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ user: makeUser(), token: "tok-123" }));

    await register({
      name: "Ana Souza",
      email: "ana@cafe.test",
      password: "segredo123",
      password_confirmation: "segredo123",
    });

    const { url, init } = lastCall();
    expect(url).toBe(`${API_URL}/auth/register`);
    expect(JSON.parse(init.body as string).password_confirmation).toBe("segredo123");
  });

  it("manda o token no header Authorization e desembrulha o /auth/me", async () => {
    const user = makeUser();
    fetchMock.mockResolvedValue(jsonResponse({ data: user }));

    await expect(me("tok-123")).resolves.toEqual(user);

    const { url, headers } = lastCall();
    expect(url).toBe(`${API_URL}/auth/me`);
    // É esse header que o middleware auth:sanctum lê.
    expect(headers.Authorization).toBe("Bearer tok-123");
  });

  it("aceita 204 sem corpo no logout", async () => {
    const noContent = {
      ok: true,
      status: 204,
      json: async () => {
        throw new SyntaxError("Unexpected end of JSON input");
      },
    } as unknown as Response;
    fetchMock.mockResolvedValue(noContent);

    await expect(logout("tok-123")).resolves.toBeUndefined();
    expect(lastCall().headers.Authorization).toBe("Bearer tok-123");
  });
});

describe("helpers de exibição", () => {
  it("formata preço em real", () => {
    // O Intl usa espaço não separável entre R$ e o número.
    expect(formatPrice(49.9).replace(/ /g, " ")).toBe("R$ 49,90");
    expect(formatPrice(0).replace(/ /g, " ")).toBe("R$ 0,00");
    expect(formatPrice(1234.5).replace(/ /g, " ")).toBe("R$ 1.234,50");
  });

  it("traduz os níveis de torra", () => {
    expect(roastLabel).toEqual({
      light: "Torra clara",
      medium: "Torra média",
      dark: "Torra escura",
    });
  });
});
