import { Collections } from "@/components/home/Collections";
import { CtaBand } from "@/components/home/CtaBand";
import { Faq } from "@/components/home/Faq";
import { FeaturedShelf } from "@/components/home/FeaturedShelf";
import { Hero } from "@/components/home/Hero";
import { OriginMarquee } from "@/components/home/OriginMarquee";
import { Origins } from "@/components/home/Origins";
import { Ritual } from "@/components/home/Ritual";
import { getCategories, getProducts } from "@/lib/api";
import type { Category, Product } from "@/lib/types";
import { container } from "@/lib/ui";

export default async function Home() {
  let products: Product[] = [];
  let categories: Category[] = [];
  let error: string | null = null;

  try {
    // A landing mostra recortes do catálogo — destaques, coleções, origens.
    // Filtrar e paginar é assunto da /catalogo.
    const [page, categoryList] = await Promise.all([getProducts(), getCategories()]);

    products = page.data;
    categories = categoryList;
  } catch {
    error =
      "Não consegui falar com a API. Suba o Laravel em http://localhost:8000 e rode php artisan db:seed.";
  }

  const featured = products.filter((product) => product.featured).slice(0, 3);
  const origins = [...new Set(products.map((product) => product.origin).filter(Boolean))];

  return (
    <>
      <Hero spotlight={featured[0] ?? products[0]} originCount={origins.length} />

      {error ? (
        <div className={container}>
          <div className="rounded-3xl border border-notice-foreground/25 bg-notice p-6 text-notice-foreground">
            <p className="font-serif text-lg">A API não respondeu.</p>
            <p className="mt-2 text-sm leading-6 opacity-90">{error}</p>
          </div>
        </div>
      ) : null}

      <OriginMarquee
        items={
          origins.length > 0
            ? (origins as string[])
            : ["Torra sob demanda", "Microlotes", "Origem rastreada"]
        }
      />

      <FeaturedShelf products={featured} />
      <Collections categories={categories} products={products} />
      <Ritual />
      <Origins products={products} />
      <Faq />
      <CtaBand />
    </>
  );
}
