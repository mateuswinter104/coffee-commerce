/**
 * A esfera de crema do hero — o "produto" visual da landing.
 *
 * É toda CSS: um conic-gradient borrado girando devagar cria o reflexo
 * iridescente, uma segunda camada contra-rotativa e deformando dá o
 * movimento de líquido, e gradientes radiais fixos colocam luz em cima
 * à esquerda e sombra embaixo à direita para virar volume.
 * Sem imagem, sem canvas, e some sozinha com prefers-reduced-motion.
 */
export function CremaOrb({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`orb ${className}`}>
      <div className="orb__layer orb__body" />
      <div className="orb__swirl" />
      <div className="orb__layer orb__shade" />
      <div className="orb__spec" />
      <div className="orb__layer orb__rim" />
    </div>
  );
}
