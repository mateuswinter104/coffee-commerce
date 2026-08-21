/**
 * Strings de classe compartilhadas. Ficam aqui — e não em CSS — para que
 * qualquer componente possa ajustar o resto com utilitários do Tailwind
 * na mesma linha, sem brigar por especificidade.
 */

/** Largura de leitura padrão do site. Cada página aplica a sua. */
export const container = "mx-auto w-full max-w-6xl px-6";

const button =
  "inline-flex items-center justify-center gap-2 rounded-full text-sm font-medium " +
  "transition duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 " +
  "focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-60";

/** Botão de maior peso da página: sólido, alto contraste. */
export const buttonInk = `${button} bg-ink px-6 py-3 text-ink-foreground shadow-card hover:-translate-y-0.5 hover:shadow-float`;

/** Alternativa discreta, para ficar ao lado do sólido sem competir. */
export const buttonGhost = `${button} glass px-6 py-3 text-foreground hover:border-border-strong hover:bg-surface-strong`;

/** Ação secundária dentro de cards e formulários. */
export const buttonAccent = `${button} bg-accent px-5 py-2.5 text-accent-foreground hover:opacity-90`;

export const buttonSmall = `${button} glass px-4 py-2 text-muted hover:border-border-strong hover:text-foreground`;

/** Alvo redondo de 36px usado pelos ícones da navbar. */
export const iconButton =
  "inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-border " +
  "bg-surface text-muted backdrop-blur transition hover:border-border-strong hover:text-accent " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

/** Rótulo pequeno em caixa alta que abre as seções. */
export const eyebrow = "text-xs font-medium uppercase tracking-[0.28em] text-subtle";

/** Cápsula de vidro com um ponto luminoso, usada acima dos títulos. */
export const pill =
  "inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs tracking-wide text-muted";

/** Título de seção: serifada, apertada, grande. */
export const heading =
  "font-serif tracking-[-0.03em] text-foreground [text-wrap:balance]";

export const card =
  "glass rounded-3xl transition duration-300 hover:border-border-strong hover:shadow-float";

export const input =
  "w-full rounded-2xl border border-border bg-surface px-4 py-3 text-foreground outline-none " +
  "backdrop-blur transition placeholder:text-subtle hover:border-border-strong " +
  "focus:border-accent/60 focus:ring-4 focus:ring-accent/15";
