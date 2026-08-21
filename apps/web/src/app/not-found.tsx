import Link from "next/link";
import { CremaOrb } from "@/components/CremaOrb";
import { buttonGhost, buttonInk, container, eyebrow, heading } from "@/lib/ui";

export default function NotFound() {
  return (
    <div className={`${container} relative overflow-hidden py-24 text-center sm:py-32`}>
      <CremaOrb className="pointer-events-none absolute left-1/2 top-10 w-[min(90vw,32rem)] -translate-x-1/2 opacity-25" />

      <div className="relative">
        <p className={eyebrow}>Erro 404</p>
        <h1 className={`${heading} mx-auto mt-5 max-w-xl text-4xl leading-[1.02] sm:text-6xl`}>
          Essa xícara está vazia.
        </h1>
        <p className="mx-auto mt-5 max-w-md text-muted">
          O endereço não corresponde a nenhum lote do catálogo. Pode ser um café
          que saiu de linha — ou o seeder da API que ainda não rodou.
        </p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <Link href="/#catalogo" className={buttonInk}>
            Ver o catálogo
          </Link>
          <Link href="/" className={buttonGhost}>
            Voltar ao início
          </Link>
        </div>
      </div>
    </div>
  );
}
