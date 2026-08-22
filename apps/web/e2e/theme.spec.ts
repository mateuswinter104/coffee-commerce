import { expect, test, type Page } from "@playwright/test";

const themeOf = (page: Page) => page.locator("html").getAttribute("data-theme");
const toggle = (page: Page) => page.getByRole("button", { name: /alternar/i });

const bodyBackground = (page: Page) =>
  page.evaluate(() => getComputedStyle(document.body).backgroundColor);

test.describe("primeira visita, sem preferência salva", () => {
  test.describe("com o sistema no escuro", () => {
    test.use({ colorScheme: "dark" });

    test("abre no escuro", async ({ page }) => {
      await page.goto("/");
      await expect.poll(() => themeOf(page)).toBe("dark");
    });
  });

  test.describe("com o sistema no claro", () => {
    test.use({ colorScheme: "light" });

    test("abre no claro", async ({ page }) => {
      await page.goto("/");
      await expect.poll(() => themeOf(page)).toBe("light");
    });
  });
});

test.describe("alternando pela navbar", () => {
  test.use({ colorScheme: "light" });

  test("troca o tema, repinta a página e guarda a escolha", async ({ page }) => {
    await page.goto("/");

    const claro = await bodyBackground(page);

    await toggle(page).click();

    await expect.poll(() => themeOf(page)).toBe("dark");
    // Se os tokens não estivessem ligados ao data-theme, a cor não mudaria.
    await expect.poll(() => bodyBackground(page)).not.toBe(claro);
    expect(await page.evaluate(() => localStorage.getItem("theme"))).toBe("dark");

    await toggle(page).click();
    await expect.poll(() => themeOf(page)).toBe("light");
    await expect.poll(() => bodyBackground(page)).toBe(claro);
  });

  test("mostra o sol no claro e a lua no escuro", async ({ page }) => {
    await page.goto("/");

    const icones = toggle(page).locator("svg");
    await expect(icones.first()).toBeVisible(); // sol
    await expect(icones.last()).toBeHidden(); // lua

    await toggle(page).click();

    await expect(icones.first()).toBeHidden();
    await expect(icones.last()).toBeVisible();
  });

  test("ajusta o color-scheme para os controles nativos", async ({ page }) => {
    await page.goto("/");

    const colorScheme = () =>
      page.evaluate(() => getComputedStyle(document.documentElement).colorScheme);

    expect(await colorScheme()).toBe("light");

    await toggle(page).click();

    // Scrollbar, inputs e menus nativos acompanham o tema.
    await expect.poll(colorScheme).toBe("dark");
  });
});

test.describe("persistência", () => {
  test.use({ colorScheme: "light" });

  test("mantém o tema depois de recarregar, sem flash", async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem("theme", "dark");
      // Guarda o tema do primeiro quadro pintado: se houvesse flash,
      // aqui ainda estaria "light" (o valor que o servidor renderiza).
      requestAnimationFrame(() => {
        (window as unknown as { __firstFrameTheme?: string | null }).__firstFrameTheme =
          document.documentElement.getAttribute("data-theme");
      });
    });

    await page.goto("/");

    await expect.poll(() => themeOf(page)).toBe("dark");
    const firstFrame = await page.evaluate(
      () => (window as unknown as { __firstFrameTheme?: string | null }).__firstFrameTheme,
    );
    expect(firstFrame).toBe("dark");
  });

  test("a escolha da pessoa vence o tema do sistema", async ({ browser }) => {
    const context = await browser.newContext({ colorScheme: "dark" });
    const dark = await context.newPage();
    await dark.addInitScript(() => localStorage.setItem("theme", "light"));

    await dark.goto("/");

    await expect.poll(() => dark.locator("html").getAttribute("data-theme")).toBe("light");
    await context.close();
  });

  test("o tema sobrevive à navegação client-side", async ({ page }) => {
    await page.goto("/");
    await toggle(page).click();
    await expect.poll(() => themeOf(page)).toBe("dark");

    // Destaques e catálogo mostram o mesmo café; qualquer um dos dois serve.
    await page.getByRole("link", { name: /Bourbon Amarelo/ }).first().click();
    await expect(page.getByRole("heading", { name: "Bourbon Amarelo" })).toBeVisible();
    expect(await themeOf(page)).toBe("dark");

    // A seta virou ícone SVG, então já não faz parte do nome acessível.
    await page.getByRole("link", { name: "Voltar ao catálogo" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(await themeOf(page)).toBe("dark");
  });

  test("vale também nas telas de conta", async ({ page }) => {
    await page.goto("/");
    await toggle(page).click();
    await expect.poll(() => themeOf(page)).toBe("dark");

    await page.goto("/login");

    expect(await themeOf(page)).toBe("dark");
    await expect(page.getByRole("heading", { name: "Entrar" })).toBeVisible();
  });
});
