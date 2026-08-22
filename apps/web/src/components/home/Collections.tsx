import Link from "next/link";
import { LuArrowRight } from "react-icons/lu";
import { SectionHeader } from "@/components/SectionHeader";
import { roastGradient } from "@/lib/api";
import type { Category, Product } from "@/lib/types";
import { buttonSmall, container } from "@/lib/ui";
import { SHOP_PATH } from "@/lib/shop";

type Shelf = {
  category: Category;
  lots: number;
  roast: Product["roast"];
};

/**
 * Monta a vitrine a partir do catálogo real: quantos lotes cada categoria
 * tem, e qual torra predomina nela — é a torra que define a cor do tile.
 */
function buildShelves(categories: Category[], products: Product[]): Shelf[] {
  return categories
    .map((category) => {
      const owned = products.filter((product) => product.category?.slug === category.slug);

      if (owned.length === 0) return null;

      const tally = new Map<Product["roast"], number>();
      for (const product of owned) {
        tally.set(product.roast, (tally.get(product.roast) ?? 0) + 1);
      }

      const roast = [...tally.entries()].sort((a, b) => b[1] - a[1])[0][0];

      return { category, lots: owned.length, roast };
    })
    .filter((shelf): shelf is Shelf => shelf !== null)
    // Prateleira mais cheia primeiro. Em ordem alfabética "Acessórios"
    // abriria a vitrine de café, o que não faz sentido nenhum.
    .sort((a, b) => b.lots - a.lots);
}

export function Collections({
  categories,
  products,
}: {
  categories: Category[];
  products: Product[];
}) {
  const shelves = buildShelves(categories, products);

  if (shelves.length === 0) return null;

  return (
    <section className={`${container} py-24 sm:py-32`}>
      <SectionHeader
        label="Coleções"
        title="Quatro jeitos de começar."
        description="Cada prateleira reúne os lotes que pedem o mesmo tipo de preparo. Escolha por onde entrar — os filtros da loja afinam o resto."
        action={
          <Link href={SHOP_PATH} className={buttonSmall}>
            Abrir o catálogo
          </Link>
        }
      />

      <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {shelves.map((shelf) => (
          <Link
            key={shelf.category.slug}
            href={`${SHOP_PATH}?category=${shelf.category.slug}`}
            className="group focus-visible:outline-none"
          >
            <div
              className="relative aspect-[4/5] overflow-hidden rounded-3xl shadow-card transition duration-300 group-hover:-translate-y-1 group-hover:shadow-float group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-accent"
              style={{ background: roastGradient[shelf.roast] }}
            >
              <div
                aria-hidden
                className="absolute inset-0"
                style={{
                  background:
                    "radial-gradient(64% 56% at 26% 14%, rgba(255,255,255,.5), transparent 62%)",
                }}
              />
              <div
                aria-hidden
                className="absolute inset-0"
                style={{
                  background:
                    "radial-gradient(86% 86% at 78% 88%, rgba(18,9,4,.6), transparent 66%)",
                }}
              />

              <span className="absolute left-4 top-4 rounded-full bg-black/45 px-2.5 py-1 text-[11px] text-white/90 backdrop-blur-sm">
                {shelf.lots} {shelf.lots === 1 ? "lote" : "lotes"}
              </span>

              {shelf.category.description ? (
                <p className="absolute inset-x-4 bottom-4 text-sm leading-6 text-white/85 [text-shadow:0_2px_12px_rgba(0,0,0,.5)]">
                  {shelf.category.description}
                </p>
              ) : null}
            </div>

            {/* A régua e a seta abaixo do tile são o gesto do Belo.Fur:
                o nome da coleção fica fora da imagem, não sobre ela. */}
            <div className="hairline mt-4" />
            <div className="mt-3 flex items-center justify-between gap-3">
              <p className="font-serif text-lg tracking-[-0.02em] text-foreground">
                {shelf.category.name}
              </p>
              <LuArrowRight
                aria-hidden
                className="size-4 shrink-0 text-subtle transition duration-300 group-hover:translate-x-1 group-hover:text-accent"
              />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
