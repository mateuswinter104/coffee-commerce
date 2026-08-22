import { screen } from "@testing-library/react";
import { Pagination } from "@/components/shop/Pagination";
import type { ShopParams } from "@/lib/shop";
import { renderWithProviders } from "../../../test-utils/render";

const params: ShopParams = {
  category: [],
  roast: ["light"],
  process: [],
  origin: [],
  inStock: false,
  sort: "featured",
  page: 2,
};

describe("Pagination", () => {
  it("some quando só existe uma página", () => {
    const { container } = renderWithProviders(
      <Pagination params={params} currentPage={1} lastPage={1} />,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it("lista as páginas e marca a atual", () => {
    renderWithProviders(<Pagination params={params} currentPage={2} lastPage={3} />);

    expect(screen.getByRole("link", { name: "1" })).toHaveAttribute("href", "/catalogo?roast=light");
    expect(screen.getByRole("link", { name: "3" })).toHaveAttribute(
      "href",
      "/catalogo?roast=light&page=3",
    );
    expect(screen.getByRole("link", { name: "2" })).toHaveAttribute("aria-current", "page");
  });

  it("nas pontas o passo deixa de ser link", () => {
    renderWithProviders(<Pagination params={params} currentPage={1} lastPage={3} />);

    // Um link que não leva a lugar nenhum confunde teclado e leitor de tela.
    expect(screen.queryByRole("link", { name: "Página anterior" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Próxima página" })).toHaveAttribute(
      "href",
      "/catalogo?roast=light&page=2",
    );
  });
});
