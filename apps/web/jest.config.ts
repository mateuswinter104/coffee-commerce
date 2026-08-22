import type { Config } from "jest";
import nextJest from "next/jest.js";

// next/jest cuida do transform (SWC), dos aliases do tsconfig, do mock de
// next/font e do carregamento dos .env — não precisa de Babel.
const createJestConfig = nextJest({ dir: "./" });

const config: Config = {
  coverageProvider: "v8",
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  // O SWC resolve o alias nos imports, mas não dentro de jest.mock("@/...").
  moduleNameMapper: { "^@/(.*)$": "<rootDir>/src/$1" },
  // e2e/ é do Playwright; se o Jest entrar lá, ele tenta rodar os specs.
  testPathIgnorePatterns: ["<rootDir>/node_modules/", "<rootDir>/.next/", "<rootDir>/e2e/"],
  collectCoverageFrom: ["src/**/*.{ts,tsx}", "!src/**/*.d.ts"],
};

export default createJestConfig(config);
