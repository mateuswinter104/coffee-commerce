/**
 * Faixa que desliza sem parar entre o hero e o catálogo. O conteúdo é
 * duplicado e a animação para em -50%, então o laço fecha sem emenda.
 */
export function OriginMarquee({ items }: { items: string[] }) {
  if (items.length === 0) return null;

  const loop = [...items, ...items];

  return (
    <section
      aria-hidden
      className="relative overflow-hidden border-y border-border py-5"
    >
      {/* Esfumaçado nas pontas: o texto entra e sai em vez de ser cortado. */}
      <div
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 sm:w-40"
        style={{ background: "linear-gradient(90deg, var(--background), transparent)" }}
      />
      <div
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 sm:w-40"
        style={{ background: "linear-gradient(270deg, var(--background), transparent)" }}
      />

      <div className="marquee">
        {loop.map((item, index) => (
          <span
            key={`${item}-${index}`}
            className="flex shrink-0 items-center gap-8 whitespace-nowrap px-8 text-sm uppercase tracking-[0.22em] text-subtle"
          >
            {item}
            <span
              className="size-1 rounded-full"
              style={{ background: "var(--orb-gold)" }}
            />
          </span>
        ))}
      </div>
    </section>
  );
}
