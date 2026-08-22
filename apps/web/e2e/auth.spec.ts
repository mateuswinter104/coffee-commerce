import { expect, test, type Page } from "@playwright/test";
import { users } from "./fixtures/catalog.mjs";

const { customer, admin } = users;

async function login(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Senha").fill(password);
  await page.getByRole("button", { name: "Entrar" }).click();
}

test.describe("visitante", () => {
  test("vê o par entrar/criar conta no header", async ({ page }) => {
    await page.goto("/");

    const navbar = page.getByRole("banner");

    await expect(navbar.getByRole("link", { name: "Entrar" })).toBeVisible();
    await expect(navbar.getByRole("link", { name: "Criar conta" })).toBeVisible();
  });

  test("é mandado para o login ao tentar abrir a conta", async ({ page }) => {
    await page.goto("/conta");

    // O guard roda no servidor: o HTML da página protegida nem chega a existir.
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole("heading", { name: "Entrar" })).toBeVisible();
  });
});

test.describe("login", () => {
  test("recusa credenciais inválidas sem sair da tela", async ({ page }) => {
    await login(page, customer.user.email, "senha-errada");

    await expect(page.getByText("Credenciais inválidas.").first()).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole("button", { name: "Entrar" })).toBeEnabled();
  });

  test("entra, atualiza o header e libera a conta", async ({ page }) => {
    await login(page, customer.user.email, customer.password);

    // O header é Server Component: só mostra o nome se o cookie chegou ao servidor.
    await expect(page.getByRole("button", { name: `Conta de ${customer.user.name}` })).toBeVisible();
    await expect(page).toHaveURL("http://127.0.0.1:3210/");

    await page.getByRole("button", { name: /Conta de/ }).click();
    await page.getByRole("menuitem", { name: "Minha conta" }).click();

    await expect(page).toHaveURL(/\/conta$/);
    // O e-mail aparece duas vezes na conta: sob o nome, no cabeçalho de
    // identidade, e de novo na lista de dados.
    await expect(page.getByText(customer.user.email).first()).toBeVisible();
    await expect(page.getByText("Cliente")).toBeVisible();
  });

  test("quem já está logado não vê a tela de login", async ({ page }) => {
    await login(page, customer.user.email, customer.password);
    await expect(page.getByRole("button", { name: /Conta de/ })).toBeVisible();

    await page.goto("/login");

    await expect(page).toHaveURL("http://127.0.0.1:3210/");
  });

  test("sai da conta e volta a ser visitante", async ({ page }) => {
    await login(page, customer.user.email, customer.password);
    await expect(page.getByRole("button", { name: /Conta de/ })).toBeVisible();

    await page.getByRole("button", { name: /Conta de/ }).click();
    await page.getByRole("menuitem", { name: "Sair" }).click();

    await expect(
      page.getByRole("banner").getByRole("link", { name: "Criar conta" }),
    ).toBeVisible();

    // Sem cookie, a área logada volta a ser proibida.
    await page.goto("/conta");
    await expect(page).toHaveURL(/\/login$/);
  });

  test("marca o admin com selo no menu", async ({ page }) => {
    await login(page, admin.user.email, admin.password);

    await page.getByRole("button", { name: /Conta de/ }).click();

    await expect(page.getByText("admin", { exact: true })).toBeVisible();
  });
});

test.describe("cadastro", () => {
  test("cria a conta e já entra logado", async ({ page }) => {
    // E-mail único por execução: o mock guarda as contas em memória.
    const email = `novo-${Date.now()}@cafe.test`;

    await page.goto("/registrar");
    await page.getByLabel("Nome").fill("Carla Dias");
    await page.getByLabel("E-mail").fill(email);
    await page.getByLabel("Senha", { exact: true }).fill("segredo123");
    await page.getByLabel("Confirmar senha").fill("segredo123");
    await page.getByRole("button", { name: "Criar conta" }).click();

    await expect(page.getByRole("button", { name: "Conta de Carla Dias" })).toBeVisible();
    await expect(page).toHaveURL("http://127.0.0.1:3210/");
  });

  test("recusa e-mail já cadastrado", async ({ page }) => {
    await page.goto("/registrar");
    await page.getByLabel("Nome").fill("Ana Souza");
    await page.getByLabel("E-mail").fill(customer.user.email);
    await page.getByLabel("Senha", { exact: true }).fill("segredo123");
    await page.getByLabel("Confirmar senha").fill("segredo123");
    await page.getByRole("button", { name: "Criar conta" }).click();

    await expect(page.getByText("Este e-mail já está em uso.")).toBeVisible();
    await expect(page).toHaveURL(/\/registrar$/);
  });
});
