import type { SortKey } from "@/lib/api";

/**
 * Contrato de URL da loja.
 *
 * A URL do browser é a única fonte de verdade dos filtros: nada de estado
 * em cliente. Cada caixa de filtro é um link que liga ou desliga um valor,
 * então a página inteira continua sendo Server Component e o botão voltar
 * do navegador funciona de graça.
 *
 * Formato: /catalogo?roast=light&roast=dark&category=especial&sort=price_asc
 */

export const SHOP_PATH = "/catalogo";

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "featured", label: "Destaques primeiro" },
  { value: "recent", label: "Mais recentes" },
  { value: "price_asc", label: "Menor preço" },
  { value: "price_desc", label: "Maior preço" },
  { value: "name", label: "Nome (A–Z)" },
];

/** Grupos de filtro que aceitam vários valores marcados ao mesmo tempo. */
export const FILTER_KEYS = ["category", "roast", "process", "origin"] as const;

export type FilterKey = (typeof FILTER_KEYS)[number];

export type ShopParams = {
  category: string[];
  roast: string[];
  process: string[];
  origin: string[];
  inStock: boolean;
  sort: SortKey;
  page: number;
};

/** O que o Next entrega em `searchParams`: chave repetida vira array. */
export type RawSearchParams = Record<string, string | string[] | undefined>;

function toList(value: string | string[] | undefined): string[] {
  if (value === undefined) return [];

  const values = Array.isArray(value) ? value : [value];
  return values.filter((item) => item.trim() !== "");
}

function isSortKey(value: string): value is SortKey {
  return SORT_OPTIONS.some((option) => option.value === value);
}

export function parseShopParams(raw: RawSearchParams): ShopParams {
  const sort = typeof raw.sort === "string" && isSortKey(raw.sort) ? raw.sort : "featured";
  const page = Number(typeof raw.page === "string" ? raw.page : "");

  return {
    category: toList(raw.category),
    roast: toList(raw.roast),
    process: toList(raw.process),
    origin: toList(raw.origin),
    inStock: raw.in_stock === "1",
    sort,
    // Página inválida ("abc", "-3", "1.5") cai para a primeira.
    page: Number.isInteger(page) && page > 1 ? page : 1,
  };
}

export function buildShopHref(params: ShopParams): string {
  const search = new URLSearchParams();

  for (const key of FILTER_KEYS) {
    for (const value of params[key]) {
      search.append(key, value);
    }
  }

  if (params.inStock) search.set("in_stock", "1");
  if (params.sort !== "featured") search.set("sort", params.sort);
  if (params.page > 1) search.set("page", String(params.page));

  const query = search.toString();
  return query ? `${SHOP_PATH}?${query}` : SHOP_PATH;
}

/**
 * Liga ou desliga um valor num grupo. Sempre volta para a página 1: manter
 * a página 3 depois de apertar o filtro costuma cair num vazio.
 */
export function toggleFilterHref(
  params: ShopParams,
  key: FilterKey,
  value: string,
): string {
  const current = params[key];
  const next = current.includes(value)
    ? current.filter((item) => item !== value)
    : [...current, value];

  return buildShopHref({ ...params, [key]: next, page: 1 });
}

export function toggleStockHref(params: ShopParams): string {
  return buildShopHref({ ...params, inStock: !params.inStock, page: 1 });
}

export function sortHref(params: ShopParams, sort: SortKey): string {
  return buildShopHref({ ...params, sort, page: 1 });
}

export function pageHref(params: ShopParams, page: number): string {
  return buildShopHref({ ...params, page });
}

export function activeFilterCount(params: ShopParams): number {
  const fromGroups = FILTER_KEYS.reduce((total, key) => total + params[key].length, 0);
  return fromGroups + (params.inStock ? 1 : 0);
}
