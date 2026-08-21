export type User = {
  id: number;
  name: string;
  email: string;
  role: "admin" | "customer";
};

export type Category = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
};

export type Product = {
  id: number;
  name: string;
  slug: string;
  origin: string | null;
  roast: "light" | "medium" | "dark";
  process: string | null;
  tasting_notes: string | null;
  price_cents: number;
  price: number;
  stock: number;
  featured: boolean;
  description: string | null;
  category: Category | null;
};

export type Paginated<T> = {
  data: T[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
};

/** Um valor disponível para filtrar, com quantos produtos ele tem. */
export type Facet = {
  value: string;
  count: number;
};

/** Tudo que a barra de filtros precisa para se montar sozinha. */
export type Facets = {
  roasts: Facet[];
  processes: Facet[];
  origins: Facet[];
  price: { min: number; max: number };
  total: number;
};
