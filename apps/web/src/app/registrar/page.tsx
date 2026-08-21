import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/RegisterForm";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Criar conta · Café Commerce",
};

export default async function RegisterPage() {
  if (await getCurrentUser()) {
    redirect("/");
  }

  return (
    <div className="mx-auto max-w-sm">
      <h1 className="font-serif text-3xl text-accent">Criar conta</h1>
      <p className="mt-2 mb-8 text-muted">
        Leva menos de um minuto.
      </p>
      <RegisterForm />
    </div>
  );
}
