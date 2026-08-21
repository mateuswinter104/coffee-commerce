import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { SectionHeader } from "@/components/SectionHeader";
import type { Product } from "@/lib/types";
import { buttonSmall, container } from "@/lib/ui";

export function FeaturedShelf({ products }: { products: Product[] }) {
  if (products.length === 0) return null;

  return (
    <section className={`${container} py-24 sm:py-32`}>
      <SectionHeader
        label="Seleção da casa"
        title="Os lotes que estamos servindo agora."
        description="Escolhidos pela mesa de prova desta semana. Quando acabam, saem da prateleira — não repomos o que não está no ponto."
        action={
          <Link href="/#catalogo" className={buttonSmall}>
            Ver o catálogo completo
          </Link>
        }
      />

      <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
