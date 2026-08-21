import { expect, test } from "@playwright/test";
import { FAILING_CATEGORY } from "./fixtures/catalog.mjs";

test.describe("catálogo", () => {
  test("lista os produtos vindos da API", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { name: /Cafés especiais/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /Bourbon Amarelo/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /Geisha Cerrado/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /Catuaí Vermelho/ })).toBeVisible();
    await expect(page.getByText(/R\$\s*49,90/)).toBeVisible();
  });

  test("filtra por categoria", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("link", { name: "Coado", exact: true }).click();

    await expect(page).toHaveURL(/\?category=coado/);
    await expect(page.getByRole("link", { name: /Geisha Cerrado/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /Bourbon Amarelo/ })).toHaveCount(0);
  });

  test("marca produto sem estoque como esgotado", async ({ page }) => {
    await page.goto("/?category=coado");

    await expect(page.getByText("Esgotado")).toBeVisible();
  });

  test("abre a página do produto a partir do card", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("link", { name: /Bourbon Amarelo/ }).click();

    await expect(page).toHaveURL(/\/products\/bourbon-amarelo$/);
    await expect(page.getByRole("heading", { name: "Bourbon Amarelo" })).toBeVisible();
    await expect(page.getByText(/R\$\s*49,90/)).toBeVisible();
    await expect(page.getByText("Torra média")).toBeVisible();
    await expect(page.getByText("Caramelo, laranja e mel")).toBeVisible();
    await expect(page.getByText("12 unidades")).toBeVisible();
  });

  test("mostra 404 para slug inexistente", async ({ page }) => {
    await page.goto("/products/cafe-que-nao-existe");

    await expect(page.getByRole("heading", { name: "Produto não encontrado" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Ir para o catálogo" })).toBeVisible();
  });

  test("avisa quando a API está fora do ar", async ({ page }) => {
    // Categoria reservada no mock: responde 500 e derruba o getProducts.
    await page.goto(`/?category=${FAILING_CATEGORY}`);

    await expect(page.getByText(/Não consegui falar com a API/)).toBeVisible();
    await expect(page.getByRole("link", { name: /Bourbon Amarelo/ })).toHaveCount(0);
  });
});
