"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import AuthPage, { openSession } from "../components/AuthPage";
import Button from "../components/Button";
import { Field, Notice } from "../components/ui";
import { api, type AuthResponse } from "../lib/api";
import { required, useForm } from "../lib/hooks";

export default function Login() {
  const params = useSearchParams();
  const back = params.get("volver");
  const form = useForm(
    (v) => ({ email: required(v.email, 320), password: required(v.password) }),
    async (v) =>
      openSession(
        await api<AuthResponse>("POST", "/auth/login", {
          email: v.email.trim(),
          password: v.password,
        }),
      ),
  );

  return (
    <AuthPage title="Iniciar sesión">
      {params.get("sesion") === "terminada" && (
        <Notice tone="warn">Tu sesión terminó. Entra otra vez para seguir donde estabas.</Notice>
      )}
      {form.errors[""] && <Notice tone="err">{form.errors[""]}</Notice>}
      <form noValidate onSubmit={form.onSubmit} className="space-y-4">
        <Field label="Correo" name="email" type="email" autoComplete="email" error={form.errors.email} />
        <Field
          label="Contraseña"
          name="password"
          type="password"
          autoComplete="current-password"
          error={form.errors.password}
        />
        <Button variant="primary" type="submit" className="w-full" disabled={form.busy}>
          {form.busy ? "Entrando…" : "Iniciar sesión"}
        </Button>
      </form>
      <p className="text-sm text-secondary">
        ¿No tienes cuenta?{" "}
        <Link
          href={back ? `/registro?volver=${encodeURIComponent(back)}` : "/registro"}
          className="text-accent underline underline-offset-4"
        >
          Crear cuenta
        </Link>
      </p>
    </AuthPage>
  );
}
