import Link from "next/link";
import type { Category } from "@/lib/types";
import { SHOP_PATH, type ShopParams, toggleFilterHref } from "@/lib/shop";

/**
 * Fileira de pills no topo da loja. Marca mais de uma ao mesmo tempo — o
 * filtro de categoria aceita vários valores, então "Espresso + Filtrados"
 * é um estado válido.
 */
export function CategoryTabs({
  categories,
  params,
}: {
  categories: Category[];
  params: ShopParams;
}) {
  const none = params.category.length === 0;

  return (
    <nav
      aria-label="Categorias"
      className="-mx-6 flex gap-2 overflow-x-auto px-6 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      <Tab href={SHOP_PATH} active={none}>
        Tudo
      </Tab>
      {categories.map((category) => (
        <Tab
          key={category.slug}
          href={toggleFilterHref(params, "category", category.slug)}
          active={params.category.includes(category.slug)}
        >
          {category.name}
        </Tab>
      ))}
    </nav>
  );
}

function Tab({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "true" : undefined}
      className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-sm transition duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
        active
          ? "bg-ink text-ink-foreground"
          : "glass text-muted hover:border-border-strong hover:text-foreground"
      }`}
    >
      {children}
    </Link>
  );
}
