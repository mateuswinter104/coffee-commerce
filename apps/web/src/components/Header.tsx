import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";
import { UserMenu } from "@/components/UserMenu";
import { getCurrentUser } from "@/lib/session";

// Server Component assíncrono: lê o cookie e já entrega o header no estado
// certo no primeiro HTML. Sem piscar "deslogado" antes de hidratar.
export async function Header() {
  const user = await getCurrentUser();

  return (
    <header className="border-b border-border bg-surface-muted/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
        <Link href="/" className="font-serif text-2xl tracking-tight text-accent">
          Café Commerce
        </Link>
        <div className="flex items-center gap-4 sm:gap-6">
          <nav className="flex gap-6 text-sm text-muted">
            <Link href="/" className="hover:text-accent">
              Catálogo
            </Link>
            <a href="http://localhost:8000/api/products" className="hover:text-accent">
              API
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <UserMenu user={user} />
          </div>
        </div>
      </div>
    </header>
  );
}
