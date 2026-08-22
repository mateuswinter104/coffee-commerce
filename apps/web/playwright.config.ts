import { defineConfig, devices } from "@playwright/test";

const APP_PORT = 3210;
const MOCK_API_PORT = 3211;
const MOCK_API_URL = `http://127.0.0.1:${MOCK_API_PORT}/api`;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: `http://127.0.0.1:${APP_PORT}`,
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    {
      // Dublê da API Laravel: os testes não dependem do PHP nem de banco seedado.
      command: `node e2e/mock-api.mjs ${MOCK_API_PORT}`,
      url: `http://127.0.0.1:${MOCK_API_PORT}/api/health`,
      reuseExistingServer: !process.env.CI,
      stdout: "pipe",
    },
    {
      // NEXT_PUBLIC_* é resolvida na compilação, por isso build e start
      // precisam rodar com a mesma env apontando para o mock.
      command: `npm run build && npm run start -- --port ${APP_PORT}`,
      url: `http://127.0.0.1:${APP_PORT}`,
      env: { NEXT_PUBLIC_API_URL: MOCK_API_URL },
      reuseExistingServer: !process.env.CI,
      timeout: 180_000,
      stdout: "pipe",
    },
  ],
});
