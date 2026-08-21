import Link from "next/link";
import { LuArrowLeft, LuArrowRight } from "react-icons/lu";
import { pageHref, type ShopParams } from "@/lib/shop";

type PaginationProps = {
  params: ShopParams;
  currentPage: number;
  lastPage: number;
};

export function Pagination({ params, currentPage, lastPage }: PaginationProps) {
  if (lastPage <= 1) return null;

  const pages = Array.from({ length: lastPage }, (_, index) => index + 1);

  return (
    <nav aria-label="Paginação" className="mt-12 flex items-center justify-center gap-2">
      <Step
        href={pageHref(params, currentPage - 1)}
        disabled={currentPage === 1}
        label="Página anterior"
      >
        <LuArrowLeft className="size-4" aria-hidden="true" />
      </Step>

      {pages.map((page) => (
        <Link
          key={page}
          href={pageHref(params, page)}
          aria-current={page === currentPage ? "page" : undefined}
          className={`inline-flex size-9 items-center justify-center rounded-full text-sm transition ${
            page === currentPage
              ? "bg-ink text-ink-foreground"
              : "glass text-muted hover:border-border-strong hover:text-foreground"
          }`}
        >
          {page}
        </Link>
      ))}

      <Step
        href={pageHref(params, currentPage + 1)}
        disabled={currentPage === lastPage}
        label="Próxima página"
      >
        <LuArrowRight className="size-4" aria-hidden="true" />
      </Step>
    </nav>
  );
}

function Step({
  href,
  disabled,
  label,
  children,
}: {
  href: string;
  disabled: boolean;
  label: string;
  children: React.ReactNode;
}) {
  // Nas pontas vira <span>: um link que não leva a lugar nenhum confunde
  // quem navega por teclado ou leitor de tela.
  if (disabled) {
    return (
      <span
        aria-hidden
        className="inline-flex size-9 items-center justify-center rounded-full border border-border text-subtle opacity-40"
      >
        {children}
      </span>
    );
  }

  return (
    <Link
      href={href}
      aria-label={label}
      className="glass inline-flex size-9 items-center justify-center rounded-full text-muted transition hover:border-border-strong hover:text-foreground"
    >
      {children}
    </Link>
  );
}
