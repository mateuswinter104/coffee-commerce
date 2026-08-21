import Link from "next/link";

export default function NotFound() {
  return (
    <div className="max-w-lg">
      <h1 className="font-serif text-4xl text-accent">Produto não encontrado</h1>
      <p className="mt-3 text-muted">
        Esse slug não existe na API. Volte ao catálogo ou confira se o seeder rodou.
      </p>
      <Link href="/" className="mt-6 inline-block text-accent underline">
        Ir para o catálogo
      </Link>
    </div>
  );
}
