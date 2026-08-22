import { SectionHeader } from "@/components/SectionHeader";
import { roastGradient, roastLabel } from "@/lib/api";
import type { Product } from "@/lib/types";
import { container } from "@/lib/ui";

type Origin = {
  place: string;
  roast: Product["roast"];
  notes: string[];
  lots: number;
};

/** Agrupa os produtos por origem — a lista abaixo é o catálogo, virado do avesso. */
function groupByOrigin(products: Product[]): Origin[] {
  const map = new Map<string, Origin>();

  for (const product of products) {
    if (!product.origin) continue;

    const origin = map.get(product.origin);

    if (origin) {
      origin.lots += 1;
      if (product.tasting_notes) origin.notes.push(product.tasting_notes);
      continue;
    }

    map.set(product.origin, {
      place: product.origin,
      roast: product.roast,
      notes: product.tasting_notes ? [product.tasting_notes] : [],
      lots: 1,
    });
  }

  return [...map.values()];
}

export function Origins({ products }: { products: Product[] }) {
  const origins = groupByOrigin(products);

  if (origins.length === 0) return null;

  return (
    <section id="origens" className={`${container} scroll-mt-28 py-24 sm:py-32`}>
      <div className="grid gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <div>
          <SectionHeader
            label="Onde nasce"
            title={
              <>
                {origins.length} origens,
                <br />
                uma torra cada.
              </>
            }
            description="Não trabalhamos com blends genéricos de safra. Cada praça entra no catálogo com nome, produtor e o perfil de torra que ela pede."
          />
        </div>

        <ul className="divide-y divide-border border-y border-border">
          {origins.map((origin) => (
            <li
              key={origin.place}
              className="group flex items-center gap-5 py-6 transition duration-300"
            >
              <span
                aria-hidden
                className="size-11 shrink-0 rounded-full ring-1 ring-border-strong transition duration-300 group-hover:scale-110"
                style={{ background: roastGradient[origin.roast] }}
              />

              <div className="min-w-0 flex-1">
                <p className="font-serif text-xl tracking-[-0.02em] text-foreground">
                  {origin.place}
                </p>
                <p className="mt-1 line-clamp-1 text-sm text-muted">
                  {origin.notes[0] ?? roastLabel[origin.roast]}
                </p>
              </div>

              <div className="shrink-0 text-right">
                <p className="text-xs uppercase tracking-[0.16em] text-subtle">
                  {roastLabel[origin.roast]}
                </p>
                <p className="mt-1 text-sm text-muted">
                  {origin.lots} {origin.lots === 1 ? "lote" : "lotes"}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
