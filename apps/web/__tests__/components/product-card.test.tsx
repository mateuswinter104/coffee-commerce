import { screen } from "@testing-library/react";
import { ProductCard } from "@/components/ProductCard";
import { makeProduct } from "../../test-utils/fixtures";
import { renderWithProviders } from "../../test-utils/render";

describe("ProductCard", () => {
  it("mostra nome, categoria, torra, origem e preço", () => {
    renderWithProviders(<ProductCard product={makeProduct()} />);

    expect(screen.getByText("Bourbon Amarelo")).toBeInTheDocument();
    // A torra virou etiqueta sobre o painel; categoria e origem dividem a
    // linha logo abaixo dele.
    expect(screen.getByText("Torra média")).toBeInTheDocument();
    expect(screen.getByText(/Espresso · Carmo de Minas, MG/)).toBeInTheDocument();
    expect(screen.getByText(/R\$\s*49,90/)).toBeInTheDocument();
  });

  it("leva para a página do produto", () => {
    renderWithProviders(<ProductCard product={makeProduct()} />);

    expect(screen.getByRole("link")).toHaveAttribute("href", "/products/bourbon-amarelo");
  });

  it("mostra o estoque disponível", () => {
    renderWithProviders(<ProductCard product={makeProduct({ stock: 42 })} />);

    expect(screen.getByText("42 em estoque")).toBeInTheDocument();
  });

  it("avisa quando o estoque está acabando", () => {
    renderWithProviders(<ProductCard product={makeProduct({ stock: 7 })} />);

    expect(screen.getByText("Últimas 7")).toBeInTheDocument();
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

    expect(screen.getByText(/Café · Carmo de Minas, MG/)).toBeInTheDocument();
  });
});
