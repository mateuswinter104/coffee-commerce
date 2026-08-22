import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LuArrowLeft } from "react-icons/lu";
import { ProductCard } from "@/components/ProductCard";
import {
  formatPrice,
  getProduct,
  getProducts,
  roastDot,
  roastGradient,
  roastLabel,
} from "@/lib/api";
import type { Product } from "@/lib/types";
import { SHOP_PATH } from "@/lib/shop";
import { buttonGhost, container, eyebrow, heading } from "@/lib/ui";

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug).catch(() => null);

  if (!product) return { title: "Produto não encontrado" };

  return {
    title: product.name,
    description: product.description ?? undefined,
  };
}

/** Outros lotes da mesma prateleira, para a pessoa não sair sem alternativa. */
async function relatedTo(product: Product): Promise<Product[]> {
  const slug = product.category?.slug;

  if (!slug) return [];

  const page = await getProducts({ category: [slug] }).catch(() => null);

  return (page?.data ?? []).filter((item) => item.id !== product.id).slice(0, 3);
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  // O catch cobre tanto slug inexistente quanto API fora do ar: nos dois
  // casos a página honesta a mostrar é a de "não encontrado".
  const product = await getProduct(slug).catch(() => null);

  if (!product) notFound();

  const related = await relatedTo(product);
  const soldOut = product.stock === 0;
  const scarce = !soldOut && product.stock <= 15;
  const notes = product.tasting_notes?.split(",").map((note) => note.trim()) ?? [];

  return (
    <div className={`${container} py-12 sm:py-16`}>
      <Link
        href={SHOP_PATH}
        className="inline-flex items-center gap-2 text-sm text-subtle transition hover:text-accent"
      >
        <LuArrowLeft className="size-4" aria-hidden="true" />
        Voltar ao catálogo
      </Link>

      <article className="mt-8 grid items-start gap-10 lg:grid-cols-[1fr_0.9fr] lg:gap-16">
        {/* Gruda no topo enquanto a coluna da direita rola: a ficha técnica é
            longa, e ler "torra clara" com o café à vista ajuda. */}
        <div className="lg:sticky lg:top-28">
          <ProductPanel product={product} notes={notes} />
        </div>

        <div className="lg:pt-6">
          <p className={eyebrow}>
            {product.category?.name ?? "Café"}
            {product.origin ? ` · ${product.origin}` : ""}
          </p>

          <h1 className={`${heading} mt-4 text-4xl leading-[1.02] sm:text-5xl`}>
            {product.name}
          </h1>

          <div className="mt-5 flex flex-wrap gap-2">
            {product.featured ? <Chip tone="accent">Seleção da casa</Chip> : null}
            {product.process ? <Chip capitalize>{product.process}</Chip> : null}
            <Chip>{roastLabel[product.roast]}</Chip>
            {scarce ? <Chip tone="accent">Últimas {product.stock}</Chip> : null}
            {soldOut ? <Chip tone="notice">Esgotado</Chip> : null}
          </div>

          {product.description ? (
            <p className="mt-6 max-w-md text-base leading-7 text-muted">
              {product.description}
            </p>
          ) : null}

          <div className="glass mt-8 rounded-3xl p-6 shadow-card">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-subtle">
                  Pacote de 250g
                </p>
                <p className="mt-1.5 font-serif text-4xl tracking-[-0.03em] text-foreground">
                  {formatPrice(product.price)}
                </p>
              </div>
              <span
                className={`rounded-full px-3 py-1.5 text-xs ${
                  soldOut ? "bg-notice text-notice-foreground" : "bg-accent-soft text-accent"
                }`}
              >
                {soldOut ? "Esgotado" : `${product.stock} em estoque`}
              </span>
            </div>

            {/* Borda tracejada e texto apagado: lê como "ainda não existe"
                em vez de um botão sólido que parece quebrado. */}
            <button
              type="button"
              disabled
              className="mt-6 w-full cursor-not-allowed rounded-full border border-dashed border-border-strong px-6 py-3 text-sm text-subtle"
            >
              Adicionar à sacola
            </button>
            <p className="mt-3 text-center text-xs text-subtle">
              Carrinho e checkout entram na próxima etapa do projeto.
            </p>
          </div>

          <dl className="mt-8 divide-y divide-border border-y border-border">
            {product.origin ? <Spec label="Origem" value={product.origin} /> : null}
            <Spec label="Torra" value={roastLabel[product.roast]}>
              <RoastMeter roast={product.roast} />
            </Spec>
            {product.process ? (
              <Spec label="Processo" value={product.process} capitalize />
            ) : null}
            {product.tasting_notes ? (
              <Spec label="Notas de prova" value={product.tasting_notes} />
            ) : null}
            <Spec label="Categoria" value={product.category?.name ?? "Café"} />
          </dl>

          <Link href="/#origens" className={`${buttonGhost} mt-8`}>
            Conhecer as origens
          </Link>
        </div>
      </article>

      {related.length > 0 ? (
        <section className="mt-24 sm:mt-32">
          <div className="flex items-end justify-between gap-6">
            <div>
              <p className={eyebrow}>Da mesma prateleira</p>
              <h2 className={`${heading} mt-3 text-2xl sm:text-3xl`}>
                Outros lotes em {product.category?.name?.toLowerCase()}
              </h2>
            </div>
            <Link
              href={`${SHOP_PATH}?category=${product.category?.slug}`}
              className="hidden shrink-0 text-sm text-muted transition hover:text-accent sm:block"
            >
              Ver a categoria →
            </Link>
          </div>

          <div className="mt-8 grid auto-rows-[17rem] gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

/** O "retrato" do café: o mesmo degradê de torra do card, em tamanho grande. */
function ProductPanel({ product, notes }: { product: Product; notes: string[] }) {
  return (
    <div
      className="relative aspect-[4/5] overflow-hidden rounded-[2rem] shadow-float sm:aspect-[5/4] lg:aspect-square"
      style={{ background: roastGradient[product.roast] }}
    >
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(58% 52% at 26% 14%, rgba(255,255,255,.55), transparent 62%)",
        }}
      />
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(80% 80% at 78% 88%, rgba(20,9,4,.55), transparent 64%)",
        }}
      />
      {/* Mesmo véu do card: garante contraste das notas sobre o degradê claro. */}
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-1/3"
        style={{ background: "linear-gradient(to top, rgba(18,9,4,.6), transparent)" }}
      />

      <span className="absolute left-5 top-5 rounded-full bg-black/50 px-3 py-1.5 text-xs tracking-wide text-white/90 backdrop-blur-sm">
        {roastLabel[product.roast]}
      </span>

      {notes.length > 0 ? (
        <div className="absolute inset-x-5 bottom-5">
          <p className="text-[11px] uppercase tracking-[0.22em] text-white/60">Notas</p>
          <p className="mt-2 font-serif text-2xl leading-tight tracking-[-0.02em] text-white [text-shadow:0_2px_16px_rgba(0,0,0,.4)] sm:text-3xl">
            {notes.join(" · ")}
          </p>
        </div>
      ) : null}
    </div>
  );
}

function Chip({
  children,
  tone = "muted",
  capitalize = false,
}: {
  children: React.ReactNode;
  tone?: "muted" | "accent" | "notice";
  capitalize?: boolean;
}) {
  const tones = {
    muted: "glass text-muted",
    accent: "bg-accent-soft text-accent",
    notice: "bg-notice text-notice-foreground",
  };

  return (
    <span
      className={`rounded-full px-3 py-1.5 text-xs ${tones[tone]} ${
        capitalize ? "capitalize" : ""
      }`}
    >
      {children}
    </span>
  );
}

function Spec({
  label,
  value,
  capitalize = false,
  children,
}: {
  label: string;
  value: string;
  capitalize?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex items-baseline justify-between gap-6 py-4">
      <dt className="text-sm text-subtle">{label}</dt>
      <dd className="flex items-center gap-3">
        <span className={`text-right text-foreground ${capitalize ? "capitalize" : ""}`}>
          {value}
        </span>
        {children}
      </dd>
    </div>
  );
}

const ROAST_SCALE = ["light", "medium", "dark"] as const;

/** A mesma escalinha do card, para a torra virar imagem e não só palavra. */
function RoastMeter({ roast }: { roast: Product["roast"] }) {
  return (
    <span aria-hidden className="flex items-center gap-1">
      {ROAST_SCALE.map((level) => (
        <span
          key={level}
          className={`rounded-full ${
            level === roast ? "size-2.5 ring-2 ring-border-strong" : "size-1.5 opacity-30"
          }`}
          style={{ background: roastDot[level] }}
        />
      ))}
    </span>
  );
}
