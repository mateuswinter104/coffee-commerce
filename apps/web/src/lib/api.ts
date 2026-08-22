import type { Category, Facets, Paginated, Product, User } from "@/lib/types";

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

export type SortKey = "featured" | "recent" | "price_asc" | "price_desc" | "name";

export type ProductQuery = {
  category?: string[];
  roast?: string[];
  process?: string[];
  origin?: string[];
  inStock?: boolean;
  featured?: boolean;
  sort?: SortKey;
  page?: number;
};

const LIST_FILTERS = ["category", "roast", "process", "origin"] as const;

function toSearchParams(query: ProductQuery): string {
  const params = new URLSearchParams();

  // O Laravel só lê vários valores no formato chave[]=a&chave[]=b. A URL do
  // browser usa a chave repetida sem colchetes, que é mais legível; a
  // conversão acontece só aqui, na borda.
  for (const key of LIST_FILTERS) {
    for (const value of query[key] ?? []) {
      params.append(`${key}[]`, value);
    }
  }

  if (query.inStock) params.set("in_stock", "1");
  if (query.featured) params.set("featured", "1");
  // "featured" é o padrão do servidor: não precisa viajar na URL.
  if (query.sort && query.sort !== "featured") params.set("sort", query.sort);
  if (query.page && query.page > 1) params.set("page", String(query.page));

  const search = params.toString();
  return search ? `?${search}` : "";
}

export function getProducts(query: ProductQuery = {}): Promise<Paginated<Product>> {
  return request<Paginated<Product>>(`/products${toSearchParams(query)}`);
}

export async function getFacets(): Promise<Facets> {
  const payload = await request<{ data: Facets }>("/products/facets");
  return payload.data;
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
/** Cor sólida de cada torra, para a escalinha de bolinhas nos cards. */
export const roastDot: Record<Product["roast"], string> = {
  light: "#e8bd7c",
  medium: "#b5722f",
  dark: "#6b3d1c",
};

export const roastGradient: Record<Product["roast"], string> = {
  light: "linear-gradient(145deg, #f7e0b4 0%, #dda054 46%, #8d5c26 100%)",
  medium: "linear-gradient(145deg, #e3ae67 0%, #a8622a 48%, #4a2a13 100%)",
  dark: "linear-gradient(145deg, #b4763a 0%, #5e3418 46%, #1d0f09 100%)",
};
