"use client";
import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import AuthPage from "@/app/components/AuthPage";
import Button from "@/app/components/Button";
import { Field, Notice } from "@/app/components/ui";
import { api, type AuthResponse, type Plan } from "@/app/lib/api";
import { required, useForm } from "@/app/lib/hooks";
import { PLAN_LABEL } from "@/app/lib/plans";
import { bytes, slugify, slugProblem } from "@/app/lib/rules";
import { startSession } from "@/app/lib/session";

export const WELCOME = "gradeflow.welcome";

export default function OrganizationSignup() {
  const [plan, setPlan] = useState<Plan>(useSearchParams().get("plan") === "PRO" ? "PRO" : "BASIC");
  // El slug sigue al nombre hasta que el usuario lo edita.
  const [name, setName] = useState("");
  const [typed, setTyped] = useState<string | null>(null);
  const slug = typed ?? slugify(name);

  const form = useForm(
    (v) => ({
      organizationName: required(v.organizationName),
      slug: slugProblem(v.slug.trim().toLowerCase()),
      fullName: required(v.fullName),
      email:
        required(v.email, 320) ??
        (/^\S+@\S+$/.test(v.email.trim()) ? undefined : "Escribe un correo válido."),
      password:
        v.password.length < 8 || v.password.length > 72
          ? "Debe tener entre 8 y 72 caracteres."
          : bytes(v.password) > 72
            ? "La contraseña es demasiado larga."
            : undefined,
    }),
    async (v) => {
      const res = await api<AuthResponse>("POST", "/organizations", {
        organizationName: v.organizationName.trim(),
        slug: v.slug.trim().toLowerCase(),
        plan,
        email: v.email.trim(),
        password: v.password,
        fullName: v.fullName.trim(),
      });
      sessionStorage.setItem(WELCOME, "1"); // A1 muestra la bienvenida una vez
      startSession(res);
    },
  );

  return (
    <AuthPage title="Crear organización" sub="Tu institución en GradeFlow. Quedarás como su administrador.">
      {form.errors[""] && <Notice tone="err">{form.errors[""]}</Notice>}
      <form noValidate onSubmit={form.onSubmit} className="space-y-4">
        <Field
          label="Nombre de la organización"
          name="organizationName"
          autoComplete="organization"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={form.errors.organizationName}
        />
        <Field
          label="Identificador"
          name="slug"
          mono
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={40}
          value={slug}
          onChange={(e) => setTyped(e.target.value)}
          error={form.errors.slug}
          hint={
            <>
              Enlace de acceso: <span className="font-mono text-primary">/o/{slug || "…"}/login</span>
            </>
          }
        />
        <fieldset>
          <legend className="mb-1.5 text-sm font-medium text-primary">Plan</legend>
          <div className="grid grid-cols-2 gap-2">
            {(["BASIC", "PRO"] as const).map((p) => (
              <label
                key={p}
                className="flex cursor-pointer items-center gap-2 rounded border border-field px-3 py-2 text-sm text-secondary has-checked:border-accent has-checked:bg-accent/10 has-checked:text-primary"
              >
                <input
                  type="radio"
                  name="plan"
                  value={p}
                  checked={plan === p}
                  onChange={() => setPlan(p)}
                  className="accent-accent"
                />
                {PLAN_LABEL[p]}
              </label>
            ))}
          </div>
          {plan === "PRO" && (
            <p className="mt-1.5 text-xs text-secondary">
              Empiezas en Básico y activamos Pro al confirmar el pago.
            </p>
          )}
        </fieldset>
        <Field label="Tu nombre completo" name="fullName" autoComplete="name" error={form.errors.fullName} />
        <Field label="Tu correo" name="email" type="email" autoComplete="email" error={form.errors.email} />
        <Field
          label="Contraseña"
          name="password"
          type="password"
          autoComplete="new-password"
          hint="De 8 a 72 caracteres."
          error={form.errors.password}
        />
        <Button variant="primary" type="submit" className="w-full" disabled={form.busy}>
          {form.busy ? "Creando organización…" : "Crear organización"}
        </Button>
      </form>
      <p className="text-sm text-secondary">
        ¿Tu organización ya usa GradeFlow?{" "}
        <Link href="/login" className="text-accent underline underline-offset-4">
          Iniciar sesión
        </Link>
      </p>
    </AuthPage>
  );
}
