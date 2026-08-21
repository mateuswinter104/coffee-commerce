import Link from "next/link";

export function Header() {
  return (
    <header className="border-b border-[#e4d8c8] bg-[#fbf7f0]/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
        <Link href="/" className="font-serif text-2xl tracking-tight text-[#3a2718]">
          Café Commerce
        </Link>
        <nav className="flex gap-6 text-sm text-[#6b5344]">
          <Link href="/" className="hover:text-[#3a2718]">
            Catálogo
          </Link>
          <a href="http://localhost:8000/api/products" className="hover:text-[#3a2718]">
            API
          </a>
        </nav>
      </div>
    </header>
  );
}
