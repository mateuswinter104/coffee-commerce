import Link from "next/link";
import { buttonGhost, buttonInk, container, heading, pill } from "@/lib/ui";

export function CtaBand() {
  return (
    <section className={container}>
      <div className="glass relative overflow-hidden rounded-[2rem] px-6 py-20 text-center shadow-float sm:px-16 sm:py-24">
        {/* Meia esfera de crema saindo por baixo, ecoando o hero. */}
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-40 left-1/2 size-[34rem] -translate-x-1/2 rounded-full blur-3xl"
          style={{ background: "radial-gradient(circle, var(--glow-warm), transparent 66%)" }}
        />

        <div className="relative">
          <p className={pill}>
            <span aria-hidden className="size-1.5 rounded-full bg-accent" />
            Frete grátis acima de R$ 120
          </p>

          <h2
            className={`${heading} mx-auto mt-7 max-w-2xl text-[clamp(2.1rem,5.5vw,3.75rem)] leading-[1]`}
          >
            A próxima torra sai segunda.
          </h2>

          <p className="mx-auto mt-5 max-w-md text-base leading-7 text-muted">
            Crie sua conta para acompanhar os lotes que entram e sair na frente
            quando um microlote curto aparecer.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link href="/registrar" className={buttonInk}>
              Criar minha conta
            </Link>
            <Link href="/#catalogo" className={buttonGhost}>
              Só olhar o catálogo
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
