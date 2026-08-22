import { expect, test, type Page } from "@playwright/test";
import { FAILING_CATEGORY } from "./fixtures/catalog.mjs";

/**
 * A loja fica em /catalogo. Os filtros são links, então cada asserção
 * daqui olha para a URL e para a grade — é o contrato inteiro da página.
 */

const grade = (page: Page) => page.locator("main");
const barra = (page: Page) => page.locator("aside");
const cafe = (page: Page, nome: RegExp) =>
  grade(page).getByRole("link", { name: nome });
/** Só os cards da grade — as pills de categoria também são links dentro de main. */
const cards = (page: Page) => page.locator('main a[href^="/products/"]');

test.describe("loja", () => {
  test("lista todos os cafés com a contagem", async ({ page }) => {
    await page.goto("/catalogo");

    await expect(page.getByText("3 cafés")).toBeVisible();
    await expect(cafe(page, /Bourbon Amarelo/)).toBeVisible();
    await expect(cafe(page, /Geisha Cerrado/)).toBeVisible();
    await expect(cafe(page, /Catuaí Vermelho/)).toBeVisible();
  });

  test("filtra por torra e soma um segundo valor no mesmo grupo", async ({ page }) => {
    await page.goto("/catalogo");

    await barra(page).getByRole("link", { name: /^Torra clara/ }).click();
    await expect(page).toHaveURL(/\?roast=light$/);
    await expect(cafe(page, /Geisha Cerrado/)).toBeVisible();
    await expect(cafe(page, /Bourbon Amarelo/)).toHaveCount(0);

    await barra(page).getByRole("link", { name: /^Torra escura/ }).click();
    await expect(page).toHaveURL(/roast=light&roast=dark/);
    await expect(cafe(page, /Geisha Cerrado/)).toBeVisible();
    await expect(cafe(page, /Catuaí Vermelho/)).toBeVisible();
    await expect(page.getByText("2 cafés")).toBeVisible();
  });

  test("clicar de novo num filtro marcado desliga ele", async ({ page }) => {
    await page.goto("/catalogo?roast=light");

    await barra(page).getByRole("link", { name: /^Torra clara/ }).click();

    await expect(page).toHaveURL(/\/catalogo$/);
    await expect(page.getByText("3 cafés")).toBeVisible();
  });

  test("grupos diferentes se somam em vez de se substituir", async ({ page }) => {
    await page.goto("/catalogo?roast=medium");

    await barra(page).getByRole("link", { name: /^natural/i }).click();

    await expect(page).toHaveURL(/roast=medium&process=natural/);
    await expect(cafe(page, /Bourbon Amarelo/)).toBeVisible();
    await expect(page.getByText("1 café")).toBeVisible();
  });

  test("só o que está em estoque esconde o esgotado", async ({ page }) => {
    await page.goto("/catalogo");

    await expect(cafe(page, /Geisha Cerrado/)).toBeVisible();

    await barra(page).getByRole("link", { name: /Só o que está em estoque/ }).click();

    await expect(page).toHaveURL(/in_stock=1/);
    await expect(cafe(page, /Geisha Cerrado/)).toHaveCount(0);
  });

  test("a pill de categoria filtra a prateleira", async ({ page }) => {
    await page.goto("/catalogo");

    await page
      .getByRole("navigation", { name: "Categorias" })
      .getByRole("link", { name: "Coado", exact: true })
      .click();

    await expect(page).toHaveURL(/category=coado/);
    await expect(cafe(page, /Geisha Cerrado/)).toBeVisible();
    await expect(cafe(page, /Bourbon Amarelo/)).toHaveCount(0);
  });

  test("ordena por menor preço", async ({ page }) => {
    await page.goto("/catalogo");

    // O rótulo atual aparece no <summary> e de novo como opção marcada
    // dentro do menu; quem abre é o summary.
    await page.locator("summary").filter({ hasText: "Destaques primeiro" }).click();
    await page.getByRole("link", { name: "Menor preço" }).click();

    await expect(page).toHaveURL(/sort=price_asc/);
    // Catuaí (39,90) na frente de Bourbon (49,90) e Geisha (89,90).
    await expect(cards(page).first()).toContainText("Catuaí Vermelho");
  });

  test("limpar devolve o catálogo inteiro", async ({ page }) => {
    await page.goto("/catalogo?roast=light&in_stock=1");

    await barra(page).getByRole("link", { name: /^Limpar/ }).click();

    await expect(page).toHaveURL(/\/catalogo$/);
    await expect(page.getByText("3 cafés")).toBeVisible();
  });

  test("combinação sem resultado explica e oferece saída", async ({ page }) => {
    await page.goto("/catalogo?roast=dark&process=lavado");

    await expect(page.getByText("Nenhum café com esses filtros.")).toBeVisible();
    await expect(page.getByRole("link", { name: "Limpar os filtros" })).toBeVisible();
  });

  test("avisa quando a API está fora do ar", async ({ page }) => {
    // Categoria reservada no mock: responde 500 e derruba o getProducts.
    await page.goto(`/catalogo?category=${FAILING_CATEGORY}`);

    await expect(page.getByText(/Não consegui falar com a API/)).toBeVisible();
    await expect(cafe(page, /Bourbon Amarelo/)).toHaveCount(0);
  });
});
