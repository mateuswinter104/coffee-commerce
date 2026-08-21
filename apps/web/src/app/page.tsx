import type { ReactNode } from "react";
import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { getCategories, getProducts } from "@/lib/api";

type HomeProps = {
  searchParams: Promise<{ category?: string }>;
};

export default async function Home({ searchParams }: HomeProps) {
  const { category } = await searchParams;

  let products;
  let categories;
  let error: string | null = null;

  try {
    [products, categories] = await Promise.all([
      getProducts(category),
      getCategories(),
    ]);
  } catch {
    error =
      "Não consegui falar com a API. Suba o Laravel em http://localhost:8000 e rode php artisan db:seed.";
  }

  return (
    <div>
      <section className="mb-10 max-w-2xl">
        <p className="text-sm uppercase tracking-[0.2em] text-[#8a6f5c]">
          Torra fresca · origem brasileira
        </p>
        <h1 className="mt-3 font-serif text-4xl leading-tight text-[#3a2718] sm:text-5xl">
          Cafés especiais para o dia a dia.
        </h1>
        <p className="mt-4 text-lg text-[#6b5344]">
          O catálogo vem da API Laravel. Filtre por categoria e abra um produto
          para ver o JSON virar página.
        </p>
      </section>

      {error ? (
        <div className="rounded-2xl border border-[#e8c9a8] bg-[#fff4e8] p-6 text-[#6b3b16]">
          {error}
        </div>
      ) : (
        <>
          <div className="mb-8 flex flex-wrap gap-2">
            <FilterChip href="/" active={!category}>
              Todos
            </FilterChip>
            {categories?.map((item) => (
              <FilterChip
                key={item.slug}
                href={`/?category=${item.slug}`}
                active={category === item.slug}
              >
                {item.name}
              </FilterChip>
            ))}
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {products?.data.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function FilterChip({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`rounded-full px-4 py-2 text-sm transition ${
        active
          ? "bg-[#3a2718] text-[#f6ead7]"
          : "bg-white text-[#6b5344] ring-1 ring-[#e4d8c8] hover:bg-[#fbf7f0]"
      }`}
    >
      {children}
    </Link>
  );
}
