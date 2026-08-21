import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { SectionHeader } from "@/components/SectionHeader";
import type { Category, Product } from "@/lib/types";
import { container } from "@/lib/ui";

type CatalogProps = {
  products: Product[];
  categories: Category[];
  /** Slug vindo de `?category=` — `undefined` quando o filtro está em "todos". */
  active?: string;
  error?: string | null;
};

export function Catalog({ products, categories, active, error }: CatalogProps) {
  const current = categories.find((category) => category.slug === active);

  return (
    <section id="catalogo" className={`${container} scroll-mt-28 py-24 sm:py-32`}>
      <SectionHeader
        label="Catálogo"
        title={current ? current.name : "Tudo que está na prateleira."}
        description={
          current?.description ??
          "Filtre por categoria. A lista vem da API a cada visita, então preço e estoque são sempre os de agora."
        }
      />

      {error ? (
        <div className="mt-12 rounded-3xl border border-notice-foreground/25 bg-notice p-8 text-notice-foreground">
          <p className="font-serif text-xl">A API não respondeu.</p>
          <p className="mt-2 max-w-xl text-sm leading-6 opacity-90">{error}</p>
        </div>
      ) : (
        <>
          <div className="mt-12 flex flex-wrap gap-2">
            <FilterChip href="/#catalogo" active={!active}>
              Todos
            </FilterChip>
            {categories.map((category) => (
              <FilterChip
                key={category.slug}
                href={`/?category=${category.slug}#catalogo`}
                active={active === category.slug}
              >
                {category.name}
              </FilterChip>
            ))}
          </div>

          {products.length === 0 ? (
            <p className="mt-12 text-muted">
              Nenhum café nessa categoria por enquanto.
            </p>
          ) : (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}

function FilterChip({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      scroll={false}
      className={`rounded-full px-4 py-2 text-sm transition duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
        active
          ? "bg-ink text-ink-foreground"
          : "glass text-muted hover:border-border-strong hover:text-foreground"
      }`}
    >
      {children}
    </Link>
  );
}
