"use client";
import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import AuthPage from "@/app/components/AuthPage";
import Button from "@/app/components/Button";
import { Field, Notice } from "@/app/components/ui";
import { api, type AuthResponse } from "@/app/lib/api";
import { required, useForm } from "@/app/lib/hooks";
import { bytes } from "@/app/lib/rules";
import { startSession } from "@/app/lib/session";

const ROLES = [
  { id: "STUDENT", label: "Estudiante" },
  { id: "TEACHER", label: "Docente" },
] as const;

/** La organización sale de la ruta /o/{slug}/registro. */
export default function Register() {
  const { slug } = useParams<{ slug: string }>();
  const [role, setRole] = useState<(typeof ROLES)[number]["id"]>("STUDENT");
  const form = useForm(
    (v) => ({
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
      teacherCode: role === "TEACHER" ? required(v.teacherCode) : undefined,
    }),
    async (v) =>
      startSession(
        await api<AuthResponse>("POST", "/auth/register", {
          organization: slug,
          email: v.email.trim(),
          password: v.password,
          fullName: v.fullName.trim(),
          role,
          ...(role === "TEACHER" && { teacherCode: v.teacherCode.trim() }),
        }),
      ),
  );

  return (
    <AuthPage
      title="Crear cuenta"
      sub={
        <>
          Organización <span className="font-mono text-primary">{slug}</span>
        </>
      }
    >
      {form.errors[""] && <Notice tone="err">{form.errors[""]}</Notice>}
      <form noValidate onSubmit={form.onSubmit} className="space-y-4">
        <fieldset>
          <legend className="mb-1.5 text-sm font-medium text-primary">Voy a usar GradeFlow como</legend>
          <div className="grid grid-cols-2 gap-2">
            {ROLES.map((r) => (
              <label
                key={r.id}
                className="flex cursor-pointer items-center gap-2 rounded border border-field px-3 py-2 text-sm text-secondary has-checked:border-accent has-checked:bg-accent/10 has-checked:text-primary"
              >
                <input
                  type="radio"
                  name="role"
                  value={r.id}
                  checked={role === r.id}
                  onChange={() => setRole(r.id)}
                  className="accent-accent"
                />
                {r.label}
              </label>
            ))}
          </div>
        </fieldset>
        {role === "TEACHER" && (
          <Field
            label="Código de docente"
            name="teacherCode"
            autoComplete="off"
            hint="Te lo da el administrador de tu organización."
            error={form.errors.teacherCode}
          />
        )}
        <Field label="Nombre completo" name="fullName" autoComplete="name" error={form.errors.fullName} />
        <Field label="Correo" name="email" type="email" autoComplete="email" error={form.errors.email} />
        <Field
          label="Contraseña"
          name="password"
          type="password"
          autoComplete="new-password"
          hint="De 8 a 72 caracteres."
          error={form.errors.password}
        />
        <Button variant="primary" type="submit" className="w-full" disabled={form.busy}>
          {form.busy ? "Creando cuenta…" : "Crear cuenta"}
        </Button>
      </form>
      <p className="text-sm text-secondary">
        ¿Ya tienes cuenta?{" "}
        <Link href={`/o/${slug}/login`} className="text-accent underline underline-offset-4">
          Iniciar sesión
        </Link>
      </p>
    </AuthPage>
  );
}
