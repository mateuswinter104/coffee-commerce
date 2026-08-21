import Link from "next/link";
import { LuArrowUpRight } from "react-icons/lu";
import { formatPrice, roastDot, roastGradient, roastLabel } from "@/lib/api";
import type { Product } from "@/lib/types";

type ProductCardProps = {
  product: Product;
  /**
   * `lg` é o tile grande da grade bento: ganha altura, e a sobra vira
   * espaço para as notas de prova em serifada.
   */
  size?: "sm" | "lg";
};

/** O que preencher o tile grande: notas de prova ou, na falta delas, a descrição. */
function highlightOf(product: Product) {
  const notes = product.tasting_notes?.split(",").map((note) => note.trim()) ?? [];

  if (notes.length > 0) {
    return { label: "Notas", text: notes.join(" · "), display: true };
  }

  // Acessório não tem nota de prova, e um tile 2x2 só com degradê fica vazio.
  if (product.description) {
    return { label: "Sobre", text: product.description, display: false };
  }

  return null;
}

export function ProductCard({ product, size = "sm" }: ProductCardProps) {
  const soldOut = product.stock === 0;
  const scarce = !soldOut && product.stock <= 15;
  const highlight = highlightOf(product);

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group glass flex h-full flex-col rounded-3xl p-2.5 shadow-card transition duration-300 hover:-translate-y-1 hover:border-border-strong hover:shadow-float focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      {/* min-h-0 deixa o painel encolher dentro do tile em vez de esticar o
          card. Sem ele — ou com um min-h fixo — o tile grande estoura a
          altura da linha no mobile e invade o card de baixo. Quem dá a
          diferença de tamanho é o span da grade, não o painel. */}
      <div
        className="relative min-h-0 flex-1 overflow-hidden rounded-[1.25rem]"
        style={{ background: roastGradient[product.roast] }}
      >
        {/* Luz vindo de cima à esquerda, igual à esfera do hero. */}
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(70% 60% at 24% 12%, rgba(255,255,255,.5), transparent 62%)",
          }}
        />
        {/* Véu no rodapé: garante contraste do que for escrito por cima. */}
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-2/5"
          style={{ background: "linear-gradient(to top, rgba(18,9,4,.62), transparent)" }}
        />
        {/* Reflexo diagonal que desliza quando o card recebe o mouse. */}
        <div
          aria-hidden
          className="absolute -inset-x-1/2 inset-y-0 -translate-x-1/3 opacity-0 transition duration-700 group-hover:translate-x-1/3 group-hover:opacity-100"
          style={{
            background:
              "linear-gradient(100deg, transparent 40%, rgba(255,255,255,.28) 50%, transparent 60%)",
          }}
        />

        <span className="absolute left-3 top-3 rounded-full bg-black/50 px-2.5 py-1 text-[11px] tracking-wide text-white/90 backdrop-blur-sm">
          {roastLabel[product.roast]}
        </span>

        <span
          aria-hidden
          className="absolute right-3 top-3 inline-flex size-8 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-sm transition duration-300 group-hover:bg-white group-hover:text-[#2a1a10]"
        >
          <LuArrowUpRight className="size-4" />
        </span>

        {size === "lg" && highlight ? (
          <div className="absolute inset-x-5 bottom-4 max-w-lg">
            <p className="text-[10px] uppercase tracking-[0.22em] text-white/60">
              {highlight.label}
            </p>
            {highlight.display ? (
              <p className="mt-1.5 font-serif text-2xl leading-tight tracking-[-0.02em] text-white [text-shadow:0_2px_16px_rgba(0,0,0,.45)]">
                {highlight.text}
              </p>
            ) : (
              <p className="mt-1.5 line-clamp-2 text-sm leading-6 text-white/85 [text-shadow:0_2px_12px_rgba(0,0,0,.5)]">
                {highlight.text}
              </p>
            )}
          </div>
        ) : null}
      </div>

      <div className="shrink-0 px-2 pb-1 pt-3.5">
        {/* Nome numa linha só para ele: dividir a linha com o preço fazia
            "Chapada Diamantina" virar "Chapada Dia…" nos tiles estreitos. */}
        <p className="truncate text-[11px] uppercase tracking-[0.16em] text-subtle">
          {product.origin ?? product.category?.name ?? "Café"}
        </p>
        <p className="mt-1.5 truncate font-serif text-lg leading-snug tracking-[-0.02em] text-foreground">
          {product.name}
        </p>

        {/* A régua fina sob o nome é o que dá o ar de catálogo impresso. */}
        <div className="hairline my-2.5" />

        <div className="flex items-center justify-between gap-3">
          <strong className="font-serif text-lg tracking-[-0.02em] text-foreground">
            {formatPrice(product.price)}
          </strong>
          <div className="flex shrink-0 items-center gap-2.5">
            <span
              className={`text-xs ${
                soldOut ? "text-notice-foreground" : scarce ? "text-accent" : "text-subtle"
              }`}
            >
              {soldOut ? "Esgotado" : scarce ? `Últimas ${product.stock}` : `${product.stock} un.`}
            </span>
            <RoastScale roast={product.roast} />
          </div>
        </div>
      </div>
    </Link>
  );
}

const ROAST_SCALE = ["light", "medium", "dark"] as const;

/** Três bolinhas da torra clara à escura, com a do produto acesa. */
function RoastScale({ roast }: { roast: Product["roast"] }) {
  return (
    <span className="flex items-center gap-1" title={roastLabel[roast]}>
      <span className="sr-only">{roastLabel[roast]}</span>
      {ROAST_SCALE.map((level) => (
        <span
          key={level}
          aria-hidden
          className={`rounded-full transition ${
            level === roast ? "size-2 ring-2 ring-border-strong" : "size-1.5 opacity-30"
          }`}
          style={{ background: roastDot[level] }}
        />
      ))}
    </span>
  );
}
