import type { Metadata } from "next";
import Link from "next/link";
import { CategoryTabs } from "@/components/shop/CategoryTabs";
import { FilterPanel } from "@/components/shop/FilterPanel";
import { Pagination } from "@/components/shop/Pagination";
import { ProductGrid } from "@/components/shop/ProductGrid";
import { SortMenu } from "@/components/shop/SortMenu";
import { getCategories, getFacets, getProducts } from "@/lib/api";
import type { Category, Facets, Paginated, Product } from "@/lib/types";
import {
  activeFilterCount,
  parseShopParams,
  type RawSearchParams,
  SHOP_PATH,
} from "@/lib/shop";
import { buttonGhost, container, eyebrow, heading } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Catálogo",
  description:
    "Todos os microlotes da casa, filtráveis por categoria, torra, processo e origem.",
};

type CatalogoPageProps = {
  searchParams: Promise<RawSearchParams>;
};

export default async function CatalogoPage({ searchParams }: CatalogoPageProps) {
  const params = parseShopParams(await searchParams);

  let page: Paginated<Product> | null = null;
  let categories: Category[] = [];
  let facets: Facets | null = null;
  let error: string | null = null;

  try {
    // Os filtros viajam para o Laravel: quem decide o que aparece é a query
    // do banco, não um .filter() aqui. É o que faz a loja continuar de pé
    // quando o catálogo crescer.
    [page, categories, facets] = await Promise.all([
      getProducts(params),
      getCategories(),
      getFacets(),
    ]);
  } catch {
    error =
      "Não consegui falar com a API. Suba o Laravel em http://localhost:8000 e rode php artisan db:seed.";
  }

  const products = page?.data ?? [];
  const total = page?.meta.total ?? 0;
  const active = activeFilterCount(params);

  return (
    <div className={`${container} py-12 sm:py-16`}>
      <header className="max-w-2xl">
        <p className={eyebrow}>A loja</p>
        <h1 className={`${heading} mt-4 text-4xl leading-[1.02] sm:text-5xl`}>
          Todo o catálogo,
          <br />
          do jeito que você procura.
        </h1>
        <p className="mt-5 text-base leading-7 text-muted">
          Cruze torra, processo e origem à vontade. Cada combinação vira um
          endereço próprio — dá para guardar nos favoritos ou mandar para
          alguém.
        </p>
      </header>

      {error ? (
        <div className="mt-12 rounded-3xl border border-notice-foreground/25 bg-notice p-8 text-notice-foreground">
          <p className="font-serif text-xl">A API não respondeu.</p>
          <p className="mt-2 max-w-xl text-sm leading-6 opacity-90">{error}</p>
        </div>
      ) : (
        <>
          <div className="mt-10">
            <CategoryTabs categories={categories} params={params} />
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-[15rem_1fr] lg:gap-12">
            <aside>
              {/* Acima de lg a barra acompanha a rolagem; abaixo, vira uma
                  gaveta em <details> para não empurrar a grade para baixo. */}
              <div className="hidden lg:sticky lg:top-28 lg:block">
                {facets ? <FilterPanel facets={facets} params={params} /> : null}
              </div>

              <details className="glass group/filters rounded-2xl px-4 py-3.5 lg:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between text-sm text-foreground [&::-webkit-details-marker]:hidden">
                  Filtros
                  {active > 0 ? (
                    <span className="rounded-full bg-accent-soft px-2 py-0.5 text-xs text-accent">
                      {active}
                    </span>
                  ) : (
                    <span className="text-xs text-subtle">torra, processo, origem</span>
                  )}
                </summary>
                <div className="mt-4">
                  {facets ? <FilterPanel facets={facets} params={params} /> : null}
                </div>
              </details>
            </aside>

            <div className="min-w-0">
              <div className="mb-6 flex items-center justify-between gap-4">
                <p className="text-sm text-muted">
                  {total} {total === 1 ? "café" : "cafés"}
                  {active > 0 ? (
                    <span className="text-subtle"> · {active} filtro{active > 1 ? "s" : ""}</span>
                  ) : null}
                </p>
                <SortMenu params={params} />
              </div>

              {products.length === 0 ? (
                <div className="glass rounded-3xl p-12 text-center">
                  <p className="font-serif text-2xl text-foreground">
                    Nenhum café com esses filtros.
                  </p>
                  <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-muted">
                    A combinação é específica demais para o tamanho da nossa
                    prateleira. Tire um filtro e tente de novo.
                  </p>
                  <Link href={SHOP_PATH} className={`${buttonGhost} mt-7`}>
                    Limpar os filtros
                  </Link>
                </div>
              ) : (
                <>
                  <ProductGrid products={products} />
                  <Pagination
                    params={params}
                    currentPage={page?.meta.current_page ?? 1}
                    lastPage={page?.meta.last_page ?? 1}
                  />
                </>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
