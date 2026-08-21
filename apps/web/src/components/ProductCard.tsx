import Link from "next/link";
import { LuArrowUpRight } from "react-icons/lu";
import { formatPrice, roastGradient, roastLabel } from "@/lib/api";
import type { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  const soldOut = product.stock === 0;
  const scarce = !soldOut && product.stock <= 15;

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group glass flex flex-col rounded-3xl p-2.5 shadow-card transition duration-300 hover:-translate-y-1 hover:border-border-strong hover:shadow-float focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <div
        className="relative h-44 overflow-hidden rounded-[1.25rem]"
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
        {/* Véu no rodapé: sem ele o nome em branco fica com contraste baixo
            demais sobre a parte clara do degradê (torra clara no tema claro). */}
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
          className="absolute right-3 top-3 inline-flex size-8 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-sm transition duration-300 group-hover:bg-white group-hover:text-[#2a1a10]"
        >
          <LuArrowUpRight className="size-4" />
        </span>

        <p className="absolute inset-x-4 bottom-3.5 font-serif text-xl leading-tight tracking-[-0.02em] text-white [text-shadow:0_2px_12px_rgba(0,0,0,.45)]">
          {product.name}
        </p>
      </div>

      <div className="flex flex-1 flex-col px-2.5 pb-1.5 pt-4">
        <p className="text-xs uppercase tracking-[0.16em] text-subtle">
          {product.category?.name ?? "Café"}
          {product.origin ? ` · ${product.origin}` : ""}
        </p>

        {product.tasting_notes ? (
          <p className="mt-2 line-clamp-1 text-sm text-muted">{product.tasting_notes}</p>
        ) : null}

        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <strong className="font-serif text-2xl tracking-[-0.02em] text-foreground">
            {formatPrice(product.price)}
          </strong>
          <span
            className={`text-xs ${
              soldOut ? "text-notice-foreground" : scarce ? "text-accent" : "text-subtle"
            }`}
          >
            {soldOut
              ? "Esgotado"
              : scarce
                ? `Últimas ${product.stock}`
                : `${product.stock} em estoque`}
          </span>
        </div>
      </div>
    </Link>
  );
}
