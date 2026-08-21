import Link from "next/link";
import { notFound } from "next/navigation";
import { formatPrice, getProduct, roastLabel } from "@/lib/api";

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;

  try {
    const product = await getProduct(slug);

    return (
      <article className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="flex min-h-80 flex-col justify-end rounded-3xl bg-panel p-8 text-panel-foreground">
          <p className="text-sm uppercase tracking-[0.2em] opacity-70">
            {product.category?.name}
          </p>
          <h1 className="mt-3 font-serif text-5xl">{product.name}</h1>
        </div>

        <div>
          <Link href="/" className="text-sm text-subtle hover:text-accent">
            ← Voltar ao catálogo
          </Link>
          <p className="mt-6 text-3xl font-semibold text-accent">
            {formatPrice(product.price)}
          </p>
          <dl className="mt-6 space-y-2 text-muted">
            {product.origin ? (
              <div>
                <dt className="text-sm text-subtle">Origem</dt>
                <dd>{product.origin}</dd>
              </div>
            ) : null}
            <div>
              <dt className="text-sm text-subtle">Torra</dt>
              <dd>{roastLabel[product.roast]}</dd>
            </div>
            {product.process ? (
              <div>
                <dt className="text-sm text-subtle">Processo</dt>
                <dd className="capitalize">{product.process}</dd>
              </div>
            ) : null}
            {product.tasting_notes ? (
              <div>
                <dt className="text-sm text-subtle">Notas</dt>
                <dd>{product.tasting_notes}</dd>
              </div>
            ) : null}
            <div>
              <dt className="text-sm text-subtle">Estoque</dt>
              <dd>{product.stock > 0 ? `${product.stock} unidades` : "Esgotado"}</dd>
            </div>
          </dl>
          {product.description ? (
            <p className="mt-6 leading-7 text-foreground">{product.description}</p>
          ) : null}
        </div>
      </article>
    );
  } catch {
    notFound();
  }
}
