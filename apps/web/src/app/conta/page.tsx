import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { buttonGhost, container, eyebrow, heading } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Minha conta",
};

export default async function AccountPage() {
  const user = await getCurrentUser();

  // Guard no servidor: o HTML da página protegida nunca chega a ser gerado
  // para quem não está logado. Bem mais seguro do que esconder no cliente.
  if (!user) {
    redirect("/login");
  }

  const isAdmin = user.role === "admin";

  return (
    <div className={`${container} py-14 sm:py-20`}>
      <div className="mx-auto max-w-2xl">
        <p className={eyebrow}>Sua conta</p>

        <div className="mt-6 flex items-center gap-5">
          <span
            aria-hidden
            className="inline-flex size-16 shrink-0 items-center justify-center rounded-full font-serif text-2xl text-accent-foreground ring-1 ring-border-strong"
            style={{
              background:
                "conic-gradient(from 210deg, var(--orb-mid), var(--orb-gold), var(--orb-light), var(--orb-mid))",
            }}
          >
            {user.name.slice(0, 1)}
          </span>
          <div className="min-w-0">
            <h1 className={`${heading} truncate text-3xl leading-tight sm:text-4xl`}>
              {user.name}
            </h1>
            <p className="mt-1 truncate text-muted">{user.email}</p>
          </div>
        </div>

        <div className="glass mt-10 overflow-hidden rounded-3xl shadow-card">
          <Row label="Nome" value={user.name} />
          <div className="hairline" />
          <Row label="E-mail" value={user.email} />
          <div className="hairline" />
          <Row
            label="Perfil"
            value={isAdmin ? "Administrador" : "Cliente"}
            badge={isAdmin}
          />
        </div>

        <p className="mt-6 text-sm leading-6 text-subtle">
          Estes dados vieram de{" "}
          <code className="rounded-md bg-accent-soft px-1.5 py-0.5 text-[13px] text-accent">
            GET /api/auth/me
          </code>
          , autenticado pelo token do Sanctum guardado em cookie httpOnly.
        </p>

        {isAdmin ? (
          <div className="glass mt-8 rounded-2xl border-accent/25 p-5">
            <p className="text-sm leading-6 text-muted">
              <span className="text-accent">Como admin</span>, seu token consegue
              criar, editar e apagar produtos direto pela API.
            </p>
          </div>
        ) : null}

        <Link href="/#catalogo" className={`${buttonGhost} mt-10`}>
          Ir para o catálogo
        </Link>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  badge = false,
}: {
  label: string;
  value: string;
  badge?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4 px-6 py-5">
      <dt className="text-sm text-subtle">{label}</dt>
      <dd className="flex min-w-0 items-center gap-2">
        <span className="truncate text-foreground">{value}</span>
        {badge ? (
          <span className="shrink-0 rounded-full bg-accent-soft px-2 py-0.5 text-[10px] uppercase tracking-[0.16em] text-accent">
            admin
          </span>
        ) : null}
      </dd>
    </div>
  );
}
