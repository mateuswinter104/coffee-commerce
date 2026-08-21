import { screen } from "@testing-library/react";
import { ProductCard } from "@/components/ProductCard";
import { makeProduct } from "../../test-utils/fixtures";
import { renderWithProviders } from "../../test-utils/render";

describe("ProductCard", () => {
  it("mostra nome, categoria, torra, origem e preço", () => {
    renderWithProviders(<ProductCard product={makeProduct()} />);

    expect(screen.getByText("Bourbon Amarelo")).toBeInTheDocument();
    expect(screen.getByText(/Espresso · Torra média/)).toBeInTheDocument();
    expect(screen.getByText("Carmo de Minas, MG")).toBeInTheDocument();
    expect(screen.getByText(/R\$\s*49,90/)).toBeInTheDocument();
  });

  it("leva para a página do produto", () => {
    renderWithProviders(<ProductCard product={makeProduct()} />);

    expect(screen.getByRole("link")).toHaveAttribute("href", "/products/bourbon-amarelo");
  });

  it("mostra o estoque disponível", () => {
    renderWithProviders(<ProductCard product={makeProduct({ stock: 7 })} />);

    expect(screen.getByText("7 em estoque")).toBeInTheDocument();
  });

  it("marca como esgotado quando o estoque zera", () => {
    renderWithProviders(<ProductCard product={makeProduct({ stock: 0 })} />);

    expect(screen.getByText("Esgotado")).toBeInTheDocument();
    expect(screen.queryByText(/em estoque/)).not.toBeInTheDocument();
  });

  it("omite a origem quando o produto não tem", () => {
    renderWithProviders(<ProductCard product={makeProduct({ origin: null })} />);

    expect(screen.queryByText("Carmo de Minas, MG")).not.toBeInTheDocument();
  });

  it("cai no rótulo genérico quando não há categoria", () => {
    renderWithProviders(<ProductCard product={makeProduct({ category: null })} />);

    expect(screen.getByText(/Café · Torra média/)).toBeInTheDocument();
  });
});
