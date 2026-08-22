import { expect, test, type Page } from "@playwright/test";
import { FAILING_CATEGORY } from "./fixtures/catalog.mjs";

/**
 * A landing passou a mostrar produtos em dois lugares: a prateleira de
 * destaques, que ignora o filtro, e o catálogo. As asserções deste arquivo
 * são sobre o catálogo, então precisam ser escopadas nele — senão um card
 * de destaque responde por outro e o teste vira strict mode violation.
 */
const catalogo = (page: Page) => page.locator("#catalogo");

test.describe("catálogo", () => {
  test("lista os produtos vindos da API", async ({ page }) => {
    await page.goto("/");

    await expect(
      page.getByRole("heading", { name: "Tudo que está na prateleira." }),
    ).toBeVisible();
    await expect(catalogo(page).getByRole("link", { name: /Bourbon Amarelo/ })).toBeVisible();
    await expect(catalogo(page).getByRole("link", { name: /Geisha Cerrado/ })).toBeVisible();
    await expect(catalogo(page).getByRole("link", { name: /Catuaí Vermelho/ })).toBeVisible();
    await expect(catalogo(page).getByText(/R\$\s*49,90/)).toBeVisible();
  });

  test("filtra por categoria", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("link", { name: "Coado", exact: true }).click();

    await expect(page).toHaveURL(/\?category=coado/);
    await expect(catalogo(page).getByRole("link", { name: /Geisha Cerrado/ })).toBeVisible();
    await expect(catalogo(page).getByRole("link", { name: /Bourbon Amarelo/ })).toHaveCount(0);
  });

  test("marca produto sem estoque como esgotado", async ({ page }) => {
    await page.goto("/?category=coado");

    await expect(catalogo(page).getByText("Esgotado")).toBeVisible();
  });

  test("abre a página do produto a partir do card", async ({ page }) => {
    await page.goto("/");

    await catalogo(page).getByRole("link", { name: /Bourbon Amarelo/ }).click();

    await expect(page).toHaveURL(/\/products\/bourbon-amarelo$/);
    await expect(page.getByRole("heading", { name: "Bourbon Amarelo" })).toBeVisible();
    await expect(page.getByText(/R\$\s*49,90/)).toBeVisible();
    await expect(page.getByText("Torra média").first()).toBeVisible();
    await expect(page.getByText("Caramelo, laranja e mel").first()).toBeVisible();
    await expect(page.getByText("12 em estoque")).toBeVisible();
  });

  test("mostra 404 para slug inexistente", async ({ page }) => {
    await page.goto("/products/cafe-que-nao-existe");

    await expect(page.getByRole("heading", { name: "Essa xícara está vazia." })).toBeVisible();
    await expect(page.getByRole("link", { name: "Ver o catálogo" })).toBeVisible();
  });

  test("avisa quando a API está fora do ar", async ({ page }) => {
    // Categoria reservada no mock: responde 500 e derruba o getProducts.
    await page.goto(`/?category=${FAILING_CATEGORY}`);

    await expect(page.getByText(/Não consegui falar com a API/)).toBeVisible();
    // A falha é só da busca filtrada: o catálogo fica vazio, e as seções que
    // usam a lista completa (já carregada) seguem de pé.
    await expect(catalogo(page).getByRole("link", { name: /Bourbon Amarelo/ })).toHaveCount(0);
  });
});
