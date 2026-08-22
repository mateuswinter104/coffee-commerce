import { LuPlus } from "react-icons/lu";
import { SectionHeader } from "@/components/SectionHeader";
import { container } from "@/lib/ui";

const questions = [
  {
    question: "Quando o café é torrado?",
    answer:
      "Depois do pedido. Torramos às segundas e quintas, e o lote descansa 48 horas antes de ir para o correio — é esse repouso que deixa a extração estável na sua casa.",
  },
  {
    question: "Vocês moem o grão para mim?",
    answer:
      "Enviamos em grão por padrão, porque o café perde aroma em minutos depois de moído. Se você ainda não tem moedor, dá para pedir a moagem do seu método na observação do pedido.",
  },
  {
    question: "Qual a diferença entre as torras?",
    answer:
      "Torra clara guarda acidez e notas de fruta, e brilha em métodos filtrados. Torra média equilibra doçura e corpo, servindo aos dois mundos. Torra escura entrega cacau e corpo denso, feita para espresso e para café com leite.",
  },
  {
    question: "De onde vem o catálogo deste site?",
    answer:
      "De uma API Laravel rodando em localhost:8000. Preço, estoque, origem e notas de prova são lidos dela a cada visita — nada aqui está escrito à mão no front-end.",
  },
];

export function Faq() {
  return (
    <section id="faq" className={`${container} scroll-mt-28 py-24 sm:py-32`}>
      <SectionHeader
        label="Perguntas frequentes"
        title="O que costumam nos perguntar."
        align="center"
      />

      <div className="mx-auto mt-14 max-w-3xl space-y-3">
        {questions.map((item) => (
          // <details> resolve o acordeão sem JavaScript nenhum — abre e fecha
          // no HTML, e continua funcionando antes da hidratação.
          <details
            key={item.question}
            className="glass group rounded-2xl px-5 py-4 transition duration-300 hover:border-border-strong open:shadow-card"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left [&::-webkit-details-marker]:hidden">
              <span className="font-serif text-lg tracking-[-0.01em] text-foreground">
                {item.question}
              </span>
              <span
                aria-hidden
                className="inline-flex size-7 shrink-0 items-center justify-center rounded-full border border-border text-muted transition duration-300 group-open:rotate-45 group-open:border-accent group-open:text-accent"
              >
                <LuPlus className="size-3.5" />
              </span>
            </summary>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-muted">{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
