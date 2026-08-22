import { screen } from "@testing-library/react";
import { ProductCard } from "@/components/ProductCard";
import { makeProduct } from "../../test-utils/fixtures";
import { renderWithProviders } from "../../test-utils/render";

describe("ProductCard", () => {
  it("mostra nome, origem, torra e preço", () => {
    renderWithProviders(<ProductCard product={makeProduct()} />);

    expect(screen.getByText("Bourbon Amarelo")).toBeInTheDocument();
    expect(screen.getByText("Carmo de Minas, MG")).toBeInTheDocument();
    expect(screen.getByText(/R\$\s*49,90/)).toBeInTheDocument();
    // A torra aparece como etiqueta sobre o painel e como texto só para
    // leitor de tela na escala de bolinhas, por isso são duas ocorrências.
    expect(screen.getAllByText("Torra média").length).toBeGreaterThan(0);
  });

  it("leva para a página do produto", () => {
    renderWithProviders(<ProductCard product={makeProduct()} />);

    expect(screen.getByRole("link")).toHaveAttribute("href", "/products/bourbon-amarelo");
  });

  it("mostra o estoque disponível", () => {
    renderWithProviders(<ProductCard product={makeProduct({ stock: 42 })} />);

    expect(screen.getByText("42 un.")).toBeInTheDocument();
  });

  it("avisa quando o estoque está acabando", () => {
    renderWithProviders(<ProductCard product={makeProduct({ stock: 7 })} />);

    expect(screen.getByText("Últimas 7")).toBeInTheDocument();
  });

  it("marca como esgotado quando o estoque zera", () => {
    renderWithProviders(<ProductCard product={makeProduct({ stock: 0 })} />);

    expect(screen.getByText("Esgotado")).toBeInTheDocument();
    expect(screen.queryByText(/un\./)).not.toBeInTheDocument();
  });

  it("cai na categoria quando o produto não tem origem", () => {
    renderWithProviders(<ProductCard product={makeProduct({ origin: null })} />);

    expect(screen.getByText("Espresso")).toBeInTheDocument();
  });

  it("cai no rótulo genérico quando não há origem nem categoria", () => {
    renderWithProviders(
      <ProductCard product={makeProduct({ origin: null, category: null })} />,
    );

    expect(screen.getByText("Café")).toBeInTheDocument();
  });

  it("no tile grande abre espaço para as notas de prova", () => {
    renderWithProviders(<ProductCard product={makeProduct()} size="lg" />);

    // A vírgula da API vira ponto médio: as notas são lidas como uma lista,
    // não como uma frase.
    expect(screen.getByText("Caramelo · laranja e mel")).toBeInTheDocument();
  });

  it("no tile grande usa a descrição quando não há notas", () => {
    renderWithProviders(
      <ProductCard product={makeProduct({ tasting_notes: null })} size="lg" />,
    );

    expect(screen.getByText("Doçura alta e corpo médio.")).toBeInTheDocument();
  });
});
