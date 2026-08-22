import { SectionHeader } from "@/components/SectionHeader";
import { container } from "@/lib/ui";

const steps = [
  {
    number: "01",
    title: "Colheita rastreada",
    text: "Compramos direto do produtor, lote a lote. Cada saco carrega fazenda, altitude e data de colheita.",
  },
  {
    number: "02",
    title: "Torra sob demanda",
    text: "Nada torra antes do pedido. O perfil é definido pela bebida que o lote pede — nunca por um padrão de fábrica.",
  },
  {
    number: "03",
    title: "Descanso de 48h",
    text: "O café repousa antes de sair. O CO₂ da torra escapa, a doçura assenta e a extração fica previsível.",
  },
  {
    number: "04",
    title: "Receita na embalagem",
    text: "Proporção, moagem e tempo impressos no verso, calibrados para o método que combina com o lote.",
  },
];

export function Ritual() {
  return (
    <section id="ritual" className={`${container} scroll-mt-28 py-24 sm:py-32`}>
      <SectionHeader
        label="Do grão à xícara"
        title={
          <>
            Quatro passos,
            <br />
            nenhum atalho.
          </>
        }
        description="O que separa um café bom de um café memorável quase nunca é o grão — é o cuidado entre a colheita e a sua xícara."
      />

      <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step) => (
          <article
            key={step.number}
            className="glass group relative overflow-hidden rounded-3xl p-6 transition duration-300 hover:-translate-y-1 hover:border-border-strong"
          >
            {/* Brilho que acende no canto quando o cartão recebe o mouse. */}
            <div
              aria-hidden
              className="pointer-events-none absolute -right-16 -top-16 size-40 rounded-full opacity-0 blur-2xl transition duration-500 group-hover:opacity-100"
              style={{ background: "radial-gradient(circle, var(--glow-warm), transparent 70%)" }}
            />

            <span
              className="relative font-serif text-5xl leading-none tracking-[-0.04em]"
              style={{
                background:
                  "linear-gradient(160deg, var(--orb-light), var(--orb-mid))",
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                color: "transparent",
              }}
            >
              {step.number}
            </span>

            <h3 className="relative mt-6 font-serif text-xl tracking-[-0.02em] text-foreground">
              {step.title}
            </h3>
            <p className="relative mt-2.5 text-sm leading-6 text-muted">{step.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
