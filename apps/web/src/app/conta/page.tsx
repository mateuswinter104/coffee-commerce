import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Minha conta · Café Commerce",
};

export default async function AccountPage() {
  const user = await getCurrentUser();

  // Guard no servidor: o HTML da página protegida nunca chega a ser gerado
  // para quem não está logado. Bem mais seguro do que esconder no cliente.
  if (!user) {
    redirect("/login");
  }

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="font-serif text-3xl text-accent">Minha conta</h1>
      <p className="mt-2 mb-8 text-muted">
        Estes dados vieram de <code className="text-sm">GET /api/auth/me</code>,
        autenticado pelo token do Sanctum.
      </p>

      <dl className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
        <Row label="Nome" value={user.name} />
        <Row label="E-mail" value={user.email} />
        <Row label="Perfil" value={user.role === "admin" ? "Administrador" : "Cliente"} />
      </dl>

      {user.role === "admin" ? (
        <p className="mt-6 rounded-xl border border-border bg-surface-muted px-4 py-3 text-sm text-muted">
          Como admin, seu token consegue criar, editar e apagar produtos pela API.
        </p>
      ) : null}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 px-5 py-4">
      <dt className="text-sm text-subtle">{label}</dt>
      <dd className="truncate text-foreground">{value}</dd>
    </div>
  );
}
