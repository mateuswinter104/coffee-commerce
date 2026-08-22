import Link from "next/link";
import { LuChevronDown } from "react-icons/lu";
import { SORT_OPTIONS, sortHref, type ShopParams } from "@/lib/shop";

/**
 * Menu de ordenação em <details>: abre e fecha no HTML, sem client component.
 * Clicar numa opção navega, então não precisa fechar sozinho.
 */
export function SortMenu({ params }: { params: ShopParams }) {
  const current = SORT_OPTIONS.find((option) => option.value === params.sort);

  return (
    <details className="group/sort relative">
      <summary className="glass flex cursor-pointer list-none items-center gap-2 rounded-full px-4 py-2 text-sm text-muted transition hover:border-border-strong hover:text-foreground [&::-webkit-details-marker]:hidden">
        {current?.label ?? "Ordenar"}
        <LuChevronDown
          aria-hidden
          className="size-3.5 transition-transform duration-200 group-open/sort:rotate-180"
        />
      </summary>

      <div className="glass-dense absolute right-0 z-30 mt-2 w-52 overflow-hidden rounded-2xl p-1.5 shadow-float">
        {SORT_OPTIONS.map((option) => (
          <Link
            key={option.value}
            href={sortHref(params, option.value)}
            aria-current={option.value === params.sort ? "true" : undefined}
            className={`block rounded-xl px-3 py-2 text-sm transition hover:bg-surface-strong ${
              option.value === params.sort ? "text-accent" : "text-muted"
            }`}
          >
            {option.label}
          </Link>
        ))}
      </div>
    </details>
  );
}
