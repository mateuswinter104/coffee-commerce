import { screen, within } from "@testing-library/react";
import { FilterPanel } from "@/components/shop/FilterPanel";
import type { ShopParams } from "@/lib/shop";
import { makeFacets } from "../../../test-utils/fixtures";
import { renderWithProviders } from "../../../test-utils/render";

function makeParams(overrides: Partial<ShopParams> = {}): ShopParams {
  return {
    category: [],
    roast: [],
    process: [],
    origin: [],
    inStock: false,
    sort: "featured",
    page: 1,
    ...overrides,
  };
}

function group(name: string) {
  return within(screen.getByText(name).closest("details") as HTMLElement);
}

describe("FilterPanel", () => {
  it("monta os grupos a partir das facetas da API", () => {
    renderWithProviders(<FilterPanel facets={makeFacets()} params={makeParams()} />);

    expect(screen.getByText("Torra")).toBeInTheDocument();
    expect(screen.getByText("Processo")).toBeInTheDocument();
    expect(screen.getByText("Origem")).toBeInTheDocument();
    expect(screen.getByText("Só o que está em estoque")).toBeInTheDocument();
  });

  it("ordena a torra da mais clara para a mais escura", () => {
    renderWithProviders(<FilterPanel facets={makeFacets()} params={makeParams()} />);

    // A API devolve em ordem alfabética (dark, light, medium), que não diz
    // nada para quem compra café.
    const rotulos = group("Torra")
      .getAllByRole("link")
      .map((link) => link.textContent);

    expect(rotulos).toEqual(["Torra clara1", "Torra média3", "Torra escura1"]);
  });

  it("mostra quantos produtos cada valor tem", () => {
    renderWithProviders(<FilterPanel facets={makeFacets()} params={makeParams()} />);

    expect(group("Processo").getByRole("link", { name: /natural/i })).toHaveTextContent("3");
  });

  it("cada opção é um link que liga o filtro na URL", () => {
    renderWithProviders(<FilterPanel facets={makeFacets()} params={makeParams()} />);

    expect(group("Torra").getByRole("link", { name: /Torra clara/ })).toHaveAttribute(
      "href",
      "/catalogo?roast=light",
    );
  });

  it("o link de um filtro já marcado desliga esse filtro", () => {
    renderWithProviders(
      <FilterPanel facets={makeFacets()} params={makeParams({ roast: ["light", "dark"] })} />,
    );

    const marcado = group("Torra").getByRole("link", { name: /Torra clara/ });

    expect(marcado).toHaveAttribute("href", "/catalogo?roast=dark");
    expect(marcado).toHaveAttribute("aria-current", "true");
  });

  it("não parte a origem que tem vírgula no nome", () => {
    renderWithProviders(<FilterPanel facets={makeFacets()} params={makeParams()} />);

    expect(group("Origem").getByRole("link", { name: /Franca, SP/ })).toHaveAttribute(
      "href",
      "/catalogo?origin=Franca%2C+SP",
    );
  });

  it("oferece limpar tudo, com a conta do que está marcado", () => {
    renderWithProviders(
      <FilterPanel
        facets={makeFacets()}
        params={makeParams({ roast: ["light"], inStock: true })}
      />,
    );

    expect(screen.getByRole("link", { name: "Limpar (2)" })).toHaveAttribute(
      "href",
      "/catalogo",
    );
  });

  it("sem filtro marcado, não há o que limpar", () => {
    renderWithProviders(<FilterPanel facets={makeFacets()} params={makeParams()} />);

    expect(screen.queryByRole("link", { name: /Limpar/ })).not.toBeInTheDocument();
  });
});
