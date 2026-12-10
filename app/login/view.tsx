"use client";
import { useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import AuthPage from "@/app/components/AuthPage";
import Button from "@/app/components/Button";
import { Field, Notice } from "@/app/components/ui";
import { api, type AuthResponse } from "@/app/lib/api";
import { ApiError, message } from "@/app/lib/errors";
import { required, useForm } from "@/app/lib/hooks";
import { lastOrg, startSession, wasAdminOf } from "@/app/lib/session";

const LINK = "text-accent underline underline-offset-4";

/**
 * /o/{slug}/login envía el slug de la ruta; /login solo correo y contraseña (la API encuentra la
 * organización) y pide el slug únicamente tras un 409 de cuenta en varias organizaciones.
 */
export default function Login({ platform = false }: { platform?: boolean }) {
  const params = useSearchParams();
  const slug = useParams<{ slug?: string }>().slug ?? null;
  const back = params.get("volver");
  const [askOrg, setAskOrg] = useState(false);

  const form = useForm(
    (v) => ({
      organization: askOrg ? required(v.organization, 40) : undefined,
      email: required(v.email, 320),
      password: required(v.password),
    }),
    async (v) => {
      const organization = slug ?? (askOrg ? v.organization.trim().toLowerCase() : undefined);
      const credentials = { email: v.email.trim(), password: v.password };
      const ownerLogin = () => api<AuthResponse>("POST", "/auth/platform/login", credentials);
      try {
        startSession(
          platform
            ? await ownerLogin()
            : await api<AuthResponse>("POST", "/auth/login", organization ? { organization, ...credentials } : credentials)
                // El propietario no entra por /auth/login: si nada coincide, se prueba su puerta; si tampoco, vale el 401 original.
                .catch((err) =>
                  err instanceof ApiError && err.status === 401
                    ? ownerLogin().catch(() => Promise.reject(err))
                    : Promise.reject(err),
                ),
        );
      } catch (err) {
        if (!(err instanceof ApiError)) throw err;
        if (err.status === 409 && !slug) {
          setAskOrg(true); // el mismo correo y contraseña en dos organizaciones
          return { "": message(err) };
        }
        // La API no distingue un slug inexistente de una contraseña incorrecta.
        if (err.status === 401 && askOrg) return { "": "Organización, correo o contraseña incorrectos." };
        if (err.detail === "Organization is suspended" && wasAdminOf(organization ?? lastOrg() ?? ""))
          return { "": "Tu organización está suspendida. Contacta con GradeFlow." };
        throw err;
      }
    },
  );

  const keep = back ? `?volver=${encodeURIComponent(back)}` : "";

  return (
    <AuthPage
      title={platform ? "Acceso del propietario" : "Iniciar sesión"}
      sub={
        slug && (
          <>
            Organización <span className="font-mono text-primary">{slug}</span>
          </>
        )
      }
    >
      {params.get("sesion") === "terminada" && (
        <Notice tone="warn">Tu sesión terminó. Entra otra vez para seguir donde estabas.</Notice>
      )}
      {form.errors[""] && <Notice tone="err">{form.errors[""]}</Notice>}
      <form noValidate onSubmit={form.onSubmit} className="space-y-4">
        {askOrg && (
          <Field
            label="Organización"
            name="organization"
            mono
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            hint="Lo encuentras en el enlace que te dio tu institución."
            error={form.errors.organization}
          />
        )}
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
      {slug && (
        <div className="space-y-1 text-sm text-secondary">
          <p>
            ¿No tienes cuenta?{" "}
            <Link href={`/o/${slug}/registro${keep}`} className={LINK}>
              Crear cuenta
            </Link>
          </p>
          <p>
            <Link href={`/login${keep}`} className={LINK}>
              ¿Otra organización?
            </Link>
          </p>
        </div>
      )}
      {!slug && !platform && (
        <p className="text-sm text-secondary">
          ¿Tu institución todavía no usa GradeFlow?{" "}
          <Link href="/registro-organizacion" className={LINK}>
            Crear organización
          </Link>
        </p>
      )}
    </AuthPage>
  );
}
