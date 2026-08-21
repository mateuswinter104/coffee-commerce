import { ProductCard } from "@/components/ProductCard";
import type { Product } from "@/lib/types";

/**
 * Grade bento: um tile a cada seis ocupa 2x2, o resto fica 1x1. É o que
 * quebra a monotonia do grid 3x3 sem precisar de fotos de tamanhos
 * diferentes — o degradê da torra estica junto.
 *
 * A conta fecha exata em três colunas: cada grupo de seis produtos ocupa
 * 4 + 5 = 9 células, ou seja três linhas cheias, sem buraco no fim.
 *
 * O span só vale de `lg` para cima; abaixo disso são uma ou duas colunas e
 * um `col-span-2` criaria coluna implícita, estourando a linha.
 */
function spanFor(index: number): string {
  return index % 6 === 0 ? "lg:col-span-2 lg:row-span-2" : "";
}

function sizeFor(index: number): "sm" | "lg" {
  return index % 6 === 0 ? "lg" : "sm";
}

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <div className="grid auto-rows-[17rem] grid-flow-dense gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product, index) => (
        <div key={product.id} className={spanFor(index)}>
          <ProductCard product={product} size={sizeFor(index)} />
        </div>
      ))}
    </div>
  );
}
