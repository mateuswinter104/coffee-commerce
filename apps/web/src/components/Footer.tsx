import Link from "next/link";
import { container, eyebrow } from "@/lib/ui";

const columns = [
  {
    title: "Catálogo",
    links: [
      { href: "/catalogo", label: "Todos os cafés" },
      { href: "/catalogo?category=especial", label: "Especiais" },
      { href: "/catalogo?category=espresso", label: "Espresso" },
      { href: "/catalogo?category=filtrado", label: "Filtrados" },
      { href: "/catalogo?category=acessorios", label: "Acessórios" },
    ],
  },
  {
    title: "A casa",
    links: [
      { href: "/#ritual", label: "Nosso ritual" },
      { href: "/#origens", label: "Origens" },
      { href: "/#faq", label: "Perguntas frequentes" },
    ],
  },
  {
    title: "Conta",
    links: [
      { href: "/login", label: "Entrar" },
      { href: "/registrar", label: "Criar conta" },
      { href: "/conta", label: "Minha conta" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="relative mt-32 overflow-hidden border-t border-border">
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-52 left-1/2 size-[40rem] -translate-x-1/2 rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, var(--glow-warm), transparent 68%)",
        }}
      />

      <div className={`${container} relative py-16`}>
        <div className="grid gap-12 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden
                className="size-7 rounded-full ring-1 ring-border-strong"
                style={{
                  background:
                    "conic-gradient(from 210deg, var(--orb-deep), var(--orb-mid), var(--orb-light), var(--orb-gold), var(--orb-deep))",
                }}
              />
              <span className="font-serif text-lg text-foreground">
                Grão & Co.
              </span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-6 text-muted">
              Microlotes brasileiros torrados sob demanda. Catálogo servido por
              uma API Laravel, vitrine em Next.js.
            </p>
          </div>

          {columns.map((column) => (
            <div key={column.title}>
              <p className={eyebrow}>{column.title}</p>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.href + link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted transition hover:text-accent"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="hairline my-10" />

        <div className="flex flex-col gap-3 text-xs text-subtle sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Grão & Co. · projeto de estudo</p>
          <a
            href="http://localhost:8000/api/products"
            className="transition hover:text-accent"
          >
            Ver a API que alimenta esta página →
          </a>
        </div>
      </div>
    </footer>
  );
}
