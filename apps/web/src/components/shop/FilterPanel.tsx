import Link from "next/link";
import { LuCheck, LuChevronDown } from "react-icons/lu";
import { roastLabel } from "@/lib/api";
import type { Facets, Product } from "@/lib/types";
import {
  activeFilterCount,
  type FilterKey,
  SHOP_PATH,
  type ShopParams,
  toggleFilterHref,
  toggleStockHref,
} from "@/lib/shop";
import { eyebrow } from "@/lib/ui";

const ROAST_ORDER: Product["roast"][] = ["light", "medium", "dark"];

function roastRank(value: string): number {
  const index = ROAST_ORDER.indexOf(value as Product["roast"]);
  return index === -1 ? ROAST_ORDER.length : index;
}

type Option = { value: string; label: string; count: number };
type Group = { key: FilterKey; label: string; options: Option[] };

/** Categoria fica de fora: ela é a fileira de pills no topo da loja. */
function buildGroups(facets: Facets): Group[] {
  return [
    {
      key: "roast",
      label: "Torra",
      // Da mais clara para a mais escura. A API devolve em ordem alfabética
      // (escura, clara, média), que não diz nada para quem compra café.
      options: [...facets.roasts]
        .sort((a, b) => roastRank(a.value) - roastRank(b.value))
        .map((facet) => ({
          value: facet.value,
          label: roastLabel[facet.value as Product["roast"]] ?? facet.value,
          count: facet.count,
        })),
    },
    {
      key: "process",
      label: "Processo",
      options: facets.processes.map((facet) => ({
        value: facet.value,
        label: facet.value,
        count: facet.count,
      })),
    },
    {
      key: "origin",
      label: "Origem",
      options: facets.origins.map((facet) => ({
        value: facet.value,
        label: facet.value,
        count: facet.count,
      })),
    },
  ];
}

type FilterPanelProps = {
  facets: Facets;
  params: ShopParams;
};

export function FilterPanel({ facets, params }: FilterPanelProps) {
  const groups = buildGroups(facets);
  const active = activeFilterCount(params);

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <p className={eyebrow}>Filtros</p>
        {active > 0 ? (
          <Link
            href={SHOP_PATH}
            className="text-xs text-accent underline decoration-accent/40 underline-offset-4 transition hover:decoration-accent"
          >
            Limpar ({active})
          </Link>
        ) : null}
      </div>

      <div className="mt-5 space-y-3">
        {groups.map((group) => (
          <FilterGroup key={group.key} group={group} params={params} />
        ))}

        <div className="glass rounded-2xl px-4 py-3.5">
          <FilterOption
            href={toggleStockHref(params)}
            label="Só o que está em estoque"
            active={params.inStock}
          />
        </div>
      </div>
    </div>
  );
}

function FilterGroup({ group, params }: { group: Group; params: ShopParams }) {
  if (group.options.length === 0) return null;

  const chosen = params[group.key];

  return (
    // <details> resolve o abre-e-fecha sem JavaScript, e já nasce aberto.
    <details open className="glass group/details rounded-2xl px-4 py-3.5">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
        <span className="text-sm text-foreground">
          {group.label}
          {chosen.length > 0 ? (
            <span className="ml-2 text-xs text-accent">{chosen.length}</span>
          ) : null}
        </span>
        <LuChevronDown
          aria-hidden
          className="size-4 shrink-0 text-subtle transition-transform duration-200 group-open/details:rotate-180"
        />
      </summary>

      <div className="mt-3 space-y-0.5">
        {group.options.map((option) => (
          <FilterOption
            key={option.value}
            href={toggleFilterHref(params, group.key, option.value)}
            label={option.label}
            count={option.count}
            active={chosen.includes(option.value)}
            capitalize={group.key === "process"}
          />
        ))}
      </div>
    </details>
  );
}

/**
 * Cada opção é um link, não um <input>. Assim os filtros vivem na URL, a
 * página segue sendo Server Component e o botão voltar do navegador
 * desfaz um filtro de cada vez.
 */
function FilterOption({
  href,
  label,
  count,
  active,
  capitalize = false,
}: {
  href: string;
  label: string;
  count?: number;
  active: boolean;
  capitalize?: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "true" : undefined}
      className="flex items-center gap-3 rounded-xl px-2 py-1.5 transition hover:bg-surface-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <span
        aria-hidden
        className={`inline-flex size-[18px] shrink-0 items-center justify-center rounded-[5px] border transition ${
          active
            ? "border-accent bg-accent text-accent-foreground"
            : "border-border-strong"
        }`}
      >
        {active ? <LuCheck className="size-3" strokeWidth={3} /> : null}
      </span>
      <span
        className={`flex-1 truncate text-sm ${capitalize ? "capitalize" : ""} ${
          active ? "text-foreground" : "text-muted"
        }`}
      >
        {label}
      </span>
      {count ? <span className="shrink-0 text-xs text-subtle">{count}</span> : null}
    </Link>
  );
}
