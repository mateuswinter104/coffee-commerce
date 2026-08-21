import Link from "next/link";
import { LuArrowUpRight } from "react-icons/lu";
import { CremaOrb } from "@/components/CremaOrb";
import type { Product } from "@/lib/types";
import { buttonGhost, buttonInk, container, heading, pill } from "@/lib/ui";

type HeroProps = {
  /** Café em destaque no card flutuante. Ausente quando a API não respondeu. */
  spotlight?: Product;
  originCount: number;
};

export function Hero({ spotlight, originCount }: HeroProps) {
  return (
    <section className="relative overflow-hidden pb-4 pt-14 sm:pt-20">
      <div className={`${container} relative z-10 flex flex-col items-center text-center`}>
        <p className={pill}>
          <span
            aria-hidden
            className="size-1.5 rounded-full bg-accent shadow-[0_0_10px_2px_var(--accent)]"
          />
          Torra fresca toda segunda-feira
        </p>

        <h1
          className={`${heading} mt-6 max-w-4xl text-[clamp(2.6rem,7.6vw,5.5rem)] font-normal leading-[0.92]`}
        >
          Eleve seu
          <br />
          ritual do café
        </h1>

        <p className="mt-6 max-w-md text-base leading-7 text-muted sm:text-lg sm:leading-8">
          Microlotes brasileiros rastreados da fazenda à xícara, torrados sob
          demanda e enviados em até 48 horas.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href="/#catalogo" className={buttonInk}>
            Ver a seleção
          </Link>
          <Link href="/#ritual" className={buttonGhost}>
            Como preparamos
          </Link>
        </div>
      </div>

      {/* A esfera nasce aqui e sangra para fora da seção, como na referência.
          A altura do palco é menor que a esfera de propósito. */}
      <div className="relative mt-10 h-[19rem] sm:mt-12 sm:h-[18rem] lg:h-[21rem]">
        {/* Mais estreita que o palco: aparece como esfera inteira mergulhando
            para fora da seção, não como um horizonte. */}
        <CremaOrb className="absolute left-1/2 top-0 w-[min(96vw,40rem)] -translate-x-1/2" />

        <FloatCard
          className="left-1 top-1 w-[12rem] sm:left-6 sm:top-10 sm:w-[14rem] lg:left-[10%] lg:top-14"
          label="Lote da semana"
          title={spotlight?.name ?? "Cerrado Mineiro 86+"}
          caption={spotlight?.tasting_notes ?? "chocolate, caramelo, nozes"}
          meter={0.46}
        />

        <FloatCard
          className="bottom-1 right-1 w-[12rem] sm:bottom-8 sm:right-6 sm:w-[13rem] lg:right-[10%]"
          // Meia fase atrás do outro card, para os dois não subirem juntos.
          floatDelay="-3.5s"
          label="Pontuação SCA"
          title="86+"
          titleClassName="font-serif text-4xl tracking-[-0.03em]"
          caption={`${originCount || 5} origens rastreadas`}
          meter={0.86}
        />
      </div>
    </section>
  );
}

type FloatCardProps = {
  className?: string;
  floatDelay?: string;
  label: string;
  title: string;
  titleClassName?: string;
  caption: string;
  /** 0 a 1 — o quanto a barrinha do rodapé aparece preenchida. */
  meter: number;
};

function FloatCard({
  className = "",
  floatDelay = "0s",
  label,
  title,
  titleClassName = "font-serif text-lg leading-tight tracking-[-0.02em]",
  caption,
  meter,
}: FloatCardProps) {
  return (
    <div
      className={`glass-dense animate-float absolute z-10 rounded-2xl p-4 shadow-float ${className}`}
      style={{ animationDelay: floatDelay }}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11px] uppercase tracking-[0.16em] text-subtle">{label}</p>
        <span
          aria-hidden
          className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-ink text-ink-foreground"
        >
          <LuArrowUpRight className="size-3" />
        </span>
      </div>

      <p className={`mt-3 text-foreground ${titleClassName}`}>{title}</p>
      <p className="mt-1 line-clamp-1 text-xs text-muted">{caption}</p>

      <div className="mt-3 h-1 overflow-hidden rounded-full bg-border">
        <div
          className="h-full rounded-full bg-accent"
          style={{ width: `${Math.round(meter * 100)}%` }}
        />
      </div>
    </div>
  );
}
