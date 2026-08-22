/**
 * Camada decorativa que fica atrás de tudo: três brilhos difusos e o
 * granulado. É `fixed` para o fundo não "andar" junto com a rolagem.
 */
export function Ambient() {
  return (
    <div aria-hidden className="grain pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div
        className="absolute -top-40 left-1/2 size-[46rem] -translate-x-1/2 rounded-full blur-3xl"
        style={{ background: "radial-gradient(circle, var(--glow-deep), transparent 68%)" }}
      />
      <div
        className="absolute -left-40 top-1/3 size-[34rem] rounded-full blur-3xl"
        style={{ background: "radial-gradient(circle, var(--glow-cool), transparent 70%)" }}
      />
      <div
        className="absolute -right-40 top-[55%] size-[38rem] rounded-full blur-3xl"
        style={{ background: "radial-gradient(circle, var(--glow-warm), transparent 70%)" }}
      />
    </div>
  );
}
