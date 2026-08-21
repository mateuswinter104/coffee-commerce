import Link from "next/link";
import { formatPrice, roastLabel } from "@/lib/api";
import type { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col rounded-2xl border border-[#e4d8c8] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="mb-4 flex h-36 items-end rounded-xl bg-[#3a2718] p-4 text-[#f6ead7]">
        <span className="font-serif text-2xl leading-none">{product.name}</span>
      </div>
      <p className="text-sm text-[#8a6f5c]">
        {product.category?.name ?? "Café"} · {roastLabel[product.roast]}
      </p>
      {product.origin ? (
        <p className="mt-1 text-sm text-[#6b5344]">{product.origin}</p>
      ) : null}
      <div className="mt-auto flex items-center justify-between pt-4">
        <strong className="text-[#3a2718]">{formatPrice(product.price)}</strong>
        <span className="text-sm text-[#8a6f5c]">
          {product.stock > 0 ? `${product.stock} em estoque` : "Esgotado"}
        </span>
      </div>
    </Link>
  );
}
