import type { Category, Product, User } from "@/lib/types";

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
