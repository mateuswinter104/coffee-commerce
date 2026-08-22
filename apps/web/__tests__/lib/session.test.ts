/**
 * @jest-environment node
 */
import { cookies } from "next/headers";
import { me } from "@/lib/api";
import { TOKEN_COOKIE, getCurrentUser, getToken } from "@/lib/session";
import { makeUser } from "../../test-utils/fixtures";

jest.mock("next/headers", () => ({ cookies: jest.fn() }));
jest.mock("@/lib/api", () => ({ me: jest.fn() }));

const cookiesMock = cookies as jest.MockedFunction<typeof cookies>;
const meMock = me as jest.MockedFunction<typeof me>;

/** Store de cookies mínimo, no formato que o next/headers devolve. */
function mockCookieStore(token?: string) {
  const store = {
    get: jest.fn((name: string) =>
      name === TOKEN_COOKIE && token ? { name, value: token } : undefined,
    ),
  };
  cookiesMock.mockResolvedValue(store as unknown as Awaited<ReturnType<typeof cookies>>);
  return store;
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe("getToken", () => {
  it("lê o token do cookie httpOnly", async () => {
    const store = mockCookieStore("tok-123");

    await expect(getToken()).resolves.toBe("tok-123");
    expect(store.get).toHaveBeenCalledWith(TOKEN_COOKIE);
  });

  it("devolve null quando não há cookie", async () => {
    mockCookieStore();
    await expect(getToken()).resolves.toBeNull();
  });
});

describe("getCurrentUser", () => {
  it("devolve o usuário do /auth/me quando há token", async () => {
    const user = makeUser();
    mockCookieStore("tok-123");
    meMock.mockResolvedValue(user);

    await expect(getCurrentUser()).resolves.toEqual(user);
    expect(meMock).toHaveBeenCalledWith("tok-123");
  });

  it("nem chama a API quando não há token", async () => {
    mockCookieStore();

    await expect(getCurrentUser()).resolves.toBeNull();
    expect(meMock).not.toHaveBeenCalled();
  });

  it("trata token expirado como visitante, sem lançar", async () => {
    mockCookieStore("tok-velho");
    meMock.mockRejectedValue(new Error("401 Unauthenticated"));

    // Uma sessão inválida não pode derrubar a página inteira.
    await expect(getCurrentUser()).resolves.toBeNull();
  });

  it("trata API fora do ar como visitante", async () => {
    mockCookieStore("tok-123");
    meMock.mockRejectedValue(new TypeError("fetch failed"));

    await expect(getCurrentUser()).resolves.toBeNull();
  });
});
