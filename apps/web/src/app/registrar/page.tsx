import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/AuthShell";
import { RegisterForm } from "@/components/RegisterForm";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Criar conta",
};

export default async function RegisterPage() {
  if (await getCurrentUser()) {
    redirect("/");
  }

  return (
    <AuthShell
      label="Primeira vez aqui"
      title="Criar conta"
      subtitle="Leva menos de um minuto e você já sai sabendo qual lote está fresco."
    >
      <RegisterForm />
    </AuthShell>
  );
}
