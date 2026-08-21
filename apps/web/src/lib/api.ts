import type { Category, Paginated, Product } from "@/lib/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api";

async function request<T>(path: string): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Falha na API (${response.status}): ${path}`);
  }

  return response.json() as Promise<T>;
}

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
