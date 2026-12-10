"use client";
import { useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import AuthPage from "@/app/components/AuthPage";
import Button from "@/app/components/Button";
import { Field, Notice, PageSkeleton } from "@/app/components/ui";
import { api, type AuthResponse } from "@/app/lib/api";
import { ApiError } from "@/app/lib/errors";
import { required, useForm } from "@/app/lib/hooks";
import { startSession, useLastOrg, wasAdminOf } from "@/app/lib/session";

const LINK = "text-accent underline underline-offset-4";

/** /o/{slug}/login, /login (pide el slug o salta a la última organización) y /plataforma/login. */
export default function Login({ platform = false }: { platform?: boolean }) {
  const params = useSearchParams();
  const slug = useParams<{ slug?: string }>().slug ?? null;
  const last = useLastOrg();
  const router = useRouter();
  const back = params.get("volver");
  const askOrg = !platform && !slug;
  const jump =
    askOrg && last && params.get("otra") === null ? `/o/${last}/login${params.size ? `?${params}` : ""}` : null;

  useEffect(() => {
    if (jump) router.replace(jump);
  }, [jump, router]);

  const form = useForm(
    (v) => ({
      organization: askOrg ? required(v.organization, 40) : undefined,
      email: required(v.email, 320),
      password: required(v.password),
    }),
    async (v) => {
      const organization = slug ?? v.organization?.trim().toLowerCase() ?? ""; // sin campo en /plataforma/login
      const credentials = { email: v.email.trim(), password: v.password };
      try {
        startSession(
          await api<AuthResponse>(
            "POST",
            platform ? "/auth/platform/login" : "/auth/login",
            platform ? credentials : { organization, ...credentials },
          ),
        );
      } catch (err) {
        // La API no distingue un slug inexistente de una contraseña incorrecta.
        if (err instanceof ApiError && err.status === 401 && askOrg)
          return { "": "Organización, correo o contraseña incorrectos." };
        if (err instanceof ApiError && err.detail === "Organization is suspended" && wasAdminOf(organization))
          return { "": "Tu organización está suspendida. Contacta con GradeFlow." };
        throw err;
      }
    },
  );

  if (askOrg && (last === undefined || jump)) return <PageSkeleton />;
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
            <Link href="/login?otra=1" className={LINK}>
              ¿Otra organización?
            </Link>
          </p>
        </div>
      )}
      {askOrg && (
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
