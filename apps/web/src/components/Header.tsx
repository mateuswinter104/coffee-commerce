import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";

export function Header() {
  return (
    <header className="border-b border-border bg-surface-muted/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
        <Link href="/" className="font-serif text-2xl tracking-tight text-accent">
          Café Commerce
        </Link>
        <div className="flex items-center gap-6">
          <nav className="flex gap-6 text-sm text-muted">
            <Link href="/" className="hover:text-accent">
              Catálogo
            </Link>
            <a href="http://localhost:8000/api/products" className="hover:text-accent">
              API
            </a>
          </nav>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
