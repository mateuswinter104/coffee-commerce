import type { Category, Facets, Product, User } from "@/lib/types";

export const category: Category = {
  id: 1,
  name: "Espresso",
  slug: "espresso",
  description: "Blends para máquina.",
};

export function makeProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: 1,
    name: "Bourbon Amarelo",
    slug: "bourbon-amarelo",
    origin: "Carmo de Minas, MG",
    roast: "medium",
    process: "natural",
    tasting_notes: "Caramelo, laranja e mel",
    price_cents: 4990,
    price: 49.9,
    stock: 12,
    featured: true,
    description: "Doçura alta e corpo médio.",
    category,
    ...overrides,
  };
}

export function makeUser(overrides: Partial<User> = {}): User {
  return {
    id: 1,
    name: "Ana Souza",
    email: "ana@cafe.test",
    role: "customer",
    ...overrides,
  };
}

export function makeFacets(overrides: Partial<Facets> = {}): Facets {
  return {
    // De propósito fora de ordem de intensidade: é assim que o Laravel
    // devolve (ORDER BY alfabético), e a barra de filtros precisa reordenar.
    roasts: [
      { value: "dark", count: 1 },
      { value: "light", count: 1 },
      { value: "medium", count: 3 },
    ],
    processes: [
      { value: "lavado", count: 2 },
      { value: "natural", count: 3 },
    ],
    origins: [
      { value: "Carmo de Minas, MG", count: 2 },
      { value: "Franca, SP", count: 1 },
    ],
    price: { min: 39.9, max: 89.9 },
    total: 5,
    ...overrides,
  };
}
