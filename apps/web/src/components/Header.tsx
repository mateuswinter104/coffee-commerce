import Link from "next/link";
import { SiteNav } from "@/components/SiteNav";
import { ThemeToggle } from "@/components/ThemeToggle";
import { UserMenu } from "@/components/UserMenu";
import { getCategories } from "@/lib/api";
import { getCurrentUser } from "@/lib/session";
import type { Category } from "@/lib/types";
import { container } from "@/lib/ui";

// Server Component assíncrono: lê o cookie e já entrega o header no estado
// certo no primeiro HTML. Sem piscar "deslogado" antes de hidratar.
export async function Header() {
  const [user, categories] = await Promise.all([
    getCurrentUser(),
    safeCategories(),
  ]);

  return (
    <header className="sticky top-0 z-40 pt-3 sm:pt-5">
      <div className={container}>
        <div className="glass-dense flex items-center gap-3 rounded-full py-2 pl-4 pr-2 shadow-card sm:pl-5">
          <Link
            href="/"
            className="group flex shrink-0 items-center gap-2.5 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            <span
              aria-hidden
              className="size-7 rounded-full ring-1 ring-border-strong transition group-hover:scale-105"
              style={{
                background:
                  "conic-gradient(from 210deg, var(--orb-deep), var(--orb-mid), var(--orb-light), var(--orb-gold), var(--orb-deep))",
              }}
            />
            <span className="font-serif text-base tracking-[-0.02em] text-foreground sm:text-lg">
              Grão & Co.
            </span>
          </Link>

          <div className="mx-auto">
            <SiteNav categories={categories} user={user} />
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />
            <UserMenu user={user} />
          </div>
        </div>
      </div>
    </header>
  );
}

/**
 * O menu de categorias é enfeite: se a API estiver fora, o header continua
 * de pé sem dropdown em vez de derrubar a página inteira.
 */
async function safeCategories(): Promise<Category[]> {
  try {
    return await getCategories();
  } catch {
    return [];
  }
}
