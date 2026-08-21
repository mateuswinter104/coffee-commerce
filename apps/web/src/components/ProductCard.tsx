import Link from "next/link";
import { formatPrice, roastLabel } from "@/lib/api";
import type { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col rounded-2xl border border-border bg-surface p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="mb-4 flex h-36 items-end rounded-xl bg-panel p-4 text-panel-foreground">
        <span className="font-serif text-2xl leading-none">{product.name}</span>
      </div>
      <p className="text-sm text-subtle">
        {product.category?.name ?? "Café"} · {roastLabel[product.roast]}
      </p>
      {product.origin ? (
        <p className="mt-1 text-sm text-muted">{product.origin}</p>
      ) : null}
      <div className="mt-auto flex items-center justify-between pt-4">
        <strong className="text-accent">{formatPrice(product.price)}</strong>
        <span className="text-sm text-subtle">
          {product.stock > 0 ? `${product.stock} em estoque` : "Esgotado"}
        </span>
      </div>
    </Link>
  );
}
