import type { Category, Paginated, Product, User } from "@/lib/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api";

/**
 * Erro que carrega o status HTTP e os erros de validação do Laravel.
 * Um 422 do Laravel vem como { message, errors: { campo: [mensagem] } }.
 */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly errors: Record<string, string[]> = {},
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  token?: string | null;
};

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, token } = options;

  const response = await fetch(`${API_URL}${path}`, {
    method,
    cache: "no-store",
    headers: {
      Accept: "application/json",
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      // É aqui que o token vira autenticação: o middleware auth:sanctum
      // do Laravel lê exatamente esse header.
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => null);

    throw new ApiError(
      payload?.message ?? `Falha na API (${response.status}): ${path}`,
      response.status,
      payload?.errors ?? {},
    );
  }

  // 204 No Content (o logout, por exemplo) não tem corpo para desserializar.
  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

/* ---------------------------------------------------------------- catálogo */

export async function getCategories(): Promise<Category[]> {
  const payload = await request<{ data: Category[] }>("/categories");
  return payload.data;
}

export async function getProducts(category?: string): Promise<Paginated<Product>> {
  const query = category ? `?category=${encodeURIComponent(category)}` : "";
  return request<Paginated<Product>>(`/products${query}`);
}

export async function getProduct(slug: string): Promise<Product> {
  const payload = await request<{ data: Product }>(`/products/${slug}`);
  return payload.data;
}

/* ------------------------------------------------------------ autenticação */

export type AuthPayload = { user: User; token: string };

export type Credentials = { email: string; password: string };

export type RegistrationData = Credentials & {
  name: string;
  password_confirmation: string;
};

export function login(credentials: Credentials): Promise<AuthPayload> {
  return request<AuthPayload>("/auth/login", { method: "POST", body: credentials });
}

export function register(data: RegistrationData): Promise<AuthPayload> {
  return request<AuthPayload>("/auth/register", { method: "POST", body: data });
}

export function logout(token: string): Promise<void> {
  return request<void>("/auth/logout", { method: "POST", token });
}

export async function me(token: string): Promise<User> {
  // /auth/me devolve { data: {...} } porque passa por um JsonResource.
  const payload = await request<{ data: User }>("/auth/me", { token });
  return payload.data;
}

/* ---------------------------------------------------------------- helpers */

export function formatPrice(price: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(price);
}

export const roastLabel: Record<Product["roast"], string> = {
  light: "Torra clara",
  medium: "Torra média",
  dark: "Torra escura",
};

/**
 * Sem fotos no catálogo, o grão vira cor: cada torra tem o seu degradê,
 * do âmbar claro ao expresso quase preto. É o que dá identidade ao card.
 */
export const roastGradient: Record<Product["roast"], string> = {
  light: "linear-gradient(145deg, #f7e0b4 0%, #dda054 46%, #8d5c26 100%)",
  medium: "linear-gradient(145deg, #e3ae67 0%, #a8622a 48%, #4a2a13 100%)",
  dark: "linear-gradient(145deg, #b4763a 0%, #5e3418 46%, #1d0f09 100%)",
};
