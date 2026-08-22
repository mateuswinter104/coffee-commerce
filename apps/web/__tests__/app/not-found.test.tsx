import { screen } from "@testing-library/react";
import NotFound from "@/app/not-found";
import { renderWithProviders } from "../../test-utils/render";

describe("Página 404", () => {
  it("explica o que houve e oferece volta ao catálogo", () => {
    renderWithProviders(<NotFound />);

    expect(
      screen.getByRole("heading", { name: "Essa xícara está vazia." }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver o catálogo" })).toHaveAttribute(
      "href",
      "/#catalogo",
    );
    expect(screen.getByRole("link", { name: "Voltar ao início" })).toHaveAttribute(
      "href",
      "/",
    );
  });
});
