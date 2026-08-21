import { Catalog } from "@/components/home/Catalog";
import { CtaBand } from "@/components/home/CtaBand";
import { Faq } from "@/components/home/Faq";
import { FeaturedShelf } from "@/components/home/FeaturedShelf";
import { Hero } from "@/components/home/Hero";
import { OriginMarquee } from "@/components/home/OriginMarquee";
import { Origins } from "@/components/home/Origins";
import { Ritual } from "@/components/home/Ritual";
import { getCategories, getProducts } from "@/lib/api";
import type { Category, Product } from "@/lib/types";

type HomeProps = {
  searchParams: Promise<{ category?: string }>;
};

export default async function Home({ searchParams }: HomeProps) {
  const { category } = await searchParams;

  let all: Product[] = [];
  let filtered: Product[] = [];
  let categories: Category[] = [];
  let error: string | null = null;

  try {
    // A lista completa alimenta as seções da landing (destaques, origens,
    // faixa deslizante); só o catálogo lá embaixo respeita o filtro da URL.
    const [everything, categoryList] = await Promise.all([
      getProducts(),
      getCategories(),
    ]);

    all = everything.data;
    categories = categoryList;
    filtered = category ? (await getProducts(category)).data : all;
  } catch {
    error =
      "Não consegui falar com a API. Suba o Laravel em http://localhost:8000 e rode php artisan db:seed.";
  }

  const featured = all.filter((product) => product.featured).slice(0, 3);
  const origins = [...new Set(all.map((product) => product.origin).filter(Boolean))];

  return (
    <>
      <Hero spotlight={featured[0] ?? all[0]} originCount={origins.length} />

      <OriginMarquee
        items={
          origins.length > 0
            ? (origins as string[])
            : ["Torra sob demanda", "Microlotes", "Origem rastreada"]
        }
      />

      <FeaturedShelf products={featured} />
      <Ritual />
      <Origins products={all} />

      <Catalog
        products={filtered}
        categories={categories}
        active={category}
        error={error}
      />

      <Faq />
      <CtaBand />
    </>
  );
}
