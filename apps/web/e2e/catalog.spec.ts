import { expect, test } from "@playwright/test";

/**
 * A landing deixou de listar o catálogo: agora ela mostra recortes —
 * destaques, coleções e origens — e manda para /catalogo. Estes testes
 * cobrem esses recortes e a ficha do produto.
 */

test.describe("landing", () => {
  test("mostra os destaques vindos da API", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { name: /Eleve seu/ })).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Os lotes que estamos servindo agora." }),
    ).toBeVisible();
    // Só o Bourbon Amarelo é featured nas fixtures.
    await expect(page.getByRole("link", { name: /Bourbon Amarelo/ }).first()).toBeVisible();
  });

  test("monta as coleções a partir das categorias com lotes", async ({ page }) => {
    await page.goto("/");

    // A contagem de lotes também aparece na lista de origens, por isso a
    // asserção fica presa à seção de coleções.
    const colecoes = page.locator("section").filter({
      has: page.getByRole("heading", { name: "Quatro jeitos de começar." }),
    });

    await expect(colecoes.getByRole("link", { name: /Espresso/ })).toContainText("2 lotes");
    await expect(colecoes.getByRole("link", { name: /Coado/ })).toContainText("1 lote");
  });

  test("agrupa as origens do catálogo", async ({ page }) => {
    await page.goto("/");

    const origens = page.locator("#origens");

    await expect(origens.getByRole("heading", { name: /3 origens/ })).toBeVisible();
    // A origem também é a linha de cima do card de destaque e passa na
    // faixa deslizante — escopar evita casar com os outros dois.
    await expect(origens.getByText("Carmo de Minas, MG")).toBeVisible();
  });

  test("leva para a loja", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("link", { name: "Ver a seleção" }).click();

    await expect(page).toHaveURL(/\/catalogo$/);
    await expect(page.getByText("3 cafés")).toBeVisible();
  });
});

test.describe("página do produto", () => {
  test("mostra a ficha completa do café", async ({ page }) => {
    await page.goto("/catalogo");

    await page.locator("main").getByRole("link", { name: /Bourbon Amarelo/ }).click();

    await expect(page).toHaveURL(/\/products\/bourbon-amarelo$/);
    await expect(page.getByRole("heading", { name: "Bourbon Amarelo" })).toBeVisible();
    await expect(page.getByText(/R\$\s*49,90/)).toBeVisible();
    await expect(page.getByText("Torra média").first()).toBeVisible();
    await expect(page.getByText("Caramelo · laranja e mel").first()).toBeVisible();
    await expect(page.getByText("12 em estoque")).toBeVisible();
    // Chip de destaque, porque o Bourbon é featured.
    await expect(page.getByText("Seleção da casa")).toBeVisible();
  });

  test("oferece outros lotes da mesma categoria", async ({ page }) => {
    await page.goto("/products/bourbon-amarelo");

    await expect(
      page.getByRole("heading", { name: /Outros lotes em espresso/i }),
    ).toBeVisible();
    // Catuaí é o outro café de Espresso; Geisha é de Coado e fica de fora.
    await expect(page.getByRole("link", { name: /Catuaí Vermelho/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /Geisha Cerrado/ })).toHaveCount(0);
  });

  test("volta para a loja pelo link do topo", async ({ page }) => {
    await page.goto("/products/bourbon-amarelo");

    await page.getByRole("link", { name: "Voltar ao catálogo" }).click();

    await expect(page).toHaveURL(/\/catalogo$/);
  });

  test("mostra 404 para slug inexistente", async ({ page }) => {
    await page.goto("/products/cafe-que-nao-existe");

    await expect(page.getByRole("heading", { name: "Essa xícara está vazia." })).toBeVisible();
    await expect(page.getByRole("link", { name: "Ver o catálogo" })).toHaveAttribute(
      "href",
      "/catalogo",
    );
  });
});
