/** Dados no mesmo formato dos Resources do Laravel (ProductResource/CategoryResource). */

export const categories = [
  { id: 1, name: "Espresso", slug: "espresso", description: "Blends para máquina." },
  { id: 2, name: "Coado", slug: "coado", description: "Grãos para métodos filtrados." },
];

export const products = [
  {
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
    category: categories[0],
  },
  {
    id: 2,
    name: "Geisha Cerrado",
    slug: "geisha-cerrado",
    origin: "Patrocínio, MG",
    roast: "light",
    process: "lavado",
    tasting_notes: "Jasmim, bergamota e pêssego",
    price_cents: 8990,
    price: 89.9,
    stock: 0,
    featured: false,
    description: "Floral e delicado, para métodos filtrados.",
    category: categories[1],
  },
  {
    id: 3,
    name: "Catuaí Vermelho",
    slug: "catuai-vermelho",
    origin: "Franca, SP",
    roast: "dark",
    process: "cereja descascado",
    tasting_notes: "Chocolate amargo e nozes",
    price_cents: 3990,
    price: 39.9,
    stock: 30,
    featured: false,
    description: "Encorpado, para quem gosta de café forte.",
    category: categories[0],
  },
];

/** Categoria reservada: faz o mock responder 500, para testar o estado de erro. */
export const FAILING_CATEGORY = "categoria-que-falha";

export const users = {
  customer: {
    user: { id: 1, name: "Ana Souza", email: "ana@cafe.test", role: "customer" },
    password: "segredo123",
  },
  admin: {
    user: { id: 2, name: "Bruno Lima", email: "admin@cafe.test", role: "admin" },
    password: "segredo123",
  },
};
