import type { ReactElement, ReactNode } from "react";
import { render, type RenderOptions } from "@testing-library/react";
import { AppRouterContext } from "next/dist/shared/lib/app-router-context.shared-runtime";
import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { ThemeProvider } from "@/components/ThemeProvider";

/**
 * next/link e useRouter leem o AppRouterContext; fora do app do Next ele é
 * null e o render quebra. Este stub entrega um router espionável.
 */
export function createRouterStub(overrides: Partial<AppRouterInstance> = {}): AppRouterInstance {
  return {
    back: jest.fn(),
    forward: jest.fn(),
    push: jest.fn(),
    replace: jest.fn(),
    refresh: jest.fn(),
    prefetch: jest.fn(),
    ...overrides,
  } as unknown as AppRouterInstance;
}

type Options = Omit<RenderOptions, "wrapper"> & {
  router?: AppRouterInstance;
  /** Envolve também no ThemeProvider (para o que consome useTheme). */
  theme?: boolean;
};

export function renderWithProviders(
  ui: ReactElement,
  { router = createRouterStub(), theme = false, ...options }: Options = {},
) {
  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <AppRouterContext.Provider value={router}>
        {theme ? <ThemeProvider>{children}</ThemeProvider> : children}
      </AppRouterContext.Provider>
    );
  }

  return { router, ...render(ui, { wrapper: Wrapper, ...options }) };
}
