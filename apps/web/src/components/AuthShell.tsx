import type { ReactNode } from "react";
import Link from "next/link";
import { CremaOrb } from "@/components/CremaOrb";
import { container, eyebrow, heading } from "@/lib/ui";

const highlights = [
  "Torra sob demanda, enviada em até 48h",
  "Origem, produtor e altitude em cada lote",
  "Aviso quando um microlote curto entra",
];

type AuthShellProps = {
  label: string;
  title: string;
  subtitle: string;
  children: ReactNode;
};

/** Moldura das telas de entrar e criar conta: discurso à esquerda, formulário à direita. */
export function AuthShell({
  label,
  title,
  subtitle,
  children,
}: AuthShellProps) {
  return (
    <div className={`${container} py-14 sm:py-20`}>
      <div className="grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
        {/* Coluna de discurso: só aparece quando há largura para ela respirar. */}
        <div className="relative hidden lg:block">
          <CremaOrb className="pointer-events-none absolute -left-16 -top-24 w-[34rem] opacity-40" />

          <div className="relative">
            <Link
              href="/"
              className={`${eyebrow} transition hover:text-accent`}
            >
              Grão & Co.
            </Link>
            <h2 className={`${heading} mt-6 text-5xl leading-[1.02]`}>
              O café bom
              <br />
              começa no cadastro.
            </h2>
            <ul className="mt-10 space-y-4">
              {highlights.map((item) => (
                <li key={item} className="flex items-start gap-3 text-muted">
                  <span
                    aria-hidden
                    className="mt-2 size-1.5 shrink-0 rounded-full"
                    style={{ background: "var(--orb-gold)" }}
                  />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mx-auto w-full max-w-md">
          <div className="glass rounded-3xl p-7 shadow-float sm:p-9">
            <p className={eyebrow}>{label}</p>
            <h1 className={`${heading} mt-4 text-3xl leading-tight`}>
              {title}
            </h1>
            <p className="mt-3 text-sm leading-6 text-muted">{subtitle}</p>

            <div className="mt-8">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
