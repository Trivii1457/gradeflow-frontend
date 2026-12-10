"use client";
// Piezas compartidas: campos, avisos, estados de pantalla, pestañas.
import { useId, useState, type ComponentProps, type KeyboardEvent, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Button, { ButtonLink } from "./Button";
import Header from "./Header";
import { CheckIcon, CopyIcon } from "./icons";
import { ApiError, message } from "../lib/errors";
import { HOME, useSession } from "../lib/session";

const INPUT =
  "w-full rounded border border-field bg-base px-3 py-1.5 text-sm text-primary placeholder:text-secondary aria-invalid:border-warn";

type FieldProps = { label: string; hint?: ReactNode; error?: string; className?: string; mono?: boolean };

export function Field({
  label,
  hint,
  error,
  className = "",
  mono,
  multiline,
  ...props
}: FieldProps &
  (
    | ({ multiline: true } & Omit<ComponentProps<"textarea">, "className">)
    | ({ multiline?: false } & Omit<ComponentProps<"input">, "className">)
  )) {
  const id = useId();
  const shared = {
    id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error || hint ? `${id}-help` : undefined,
    className: `${INPUT} ${mono ? "font-mono text-[13px]" : ""}`,
  };
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-primary">
        {label}
      </label>
      {multiline ? (
        <textarea rows={4} {...(props as ComponentProps<"textarea">)} {...shared} />
      ) : (
        <input {...(props as ComponentProps<"input">)} {...shared} />
      )}
      {(error || hint) && (
        <p id={`${id}-help`} className={`mt-1.5 text-xs ${error ? "text-warn" : "text-secondary"}`}>
          {error || hint}
        </p>
      )}
    </div>
  );
}

const NOTICE = {
  info: "border-line bg-surface2 text-primary",
  ok: "border-ok/40 bg-ok/10 text-primary",
  warn: "border-warn/40 bg-warn/10 text-primary",
  err: "border-err/40 bg-err/10 text-primary",
} as const;

export function Notice({
  tone = "info",
  children,
  action,
}: {
  tone?: keyof typeof NOTICE;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div
      role={tone === "err" ? "alert" : "status"}
      className={`flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded border px-3 py-2 text-sm ${NOTICE[tone]}`}
    >
      <div className="min-w-0">{children}</div>
      {action}
    </div>
  );
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded border border-dashed border-line px-6 py-14 text-center">
      <p className="text-primary">{title}</p>
      {children && <div className="mt-2 text-sm text-secondary">{children}</div>}
    </div>
  );
}

export function Skeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div role="status" aria-label="Cargando" className="space-y-3">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="h-12 animate-pulse rounded bg-surface" />
      ))}
    </div>
  );
}

/** Cargando, o el error con su salida: reintentar, o volver si el recurso no está a tu alcance. */
export function Pending({ error, retry }: { error?: unknown; retry: () => void }) {
  const session = useSession();
  if (!error) return <Skeleton />;
  const gone = error instanceof ApiError && [400, 403, 404].includes(error.status);
  return (
    <Notice
      tone="err"
      action={
        gone ? (
          <ButtonLink href={session ? HOME[session.user.role] : "/"}>Volver al inicio</ButtonLink>
        ) : (
          <Button onClick={retry}>Reintentar</Button>
        )
      }
    >
      {message(error)}
    </Notice>
  );
}

/** Página de lectura: cabecera y columna centrada con scroll propio. */
export function Page({ children, ...header }: ComponentProps<typeof Header> & { children: ReactNode }) {
  return (
    <>
      <Header {...header} />
      <main className="min-h-0 flex-1 overflow-auto">
        <div className="mx-auto max-w-4xl space-y-6 px-5 py-8">{children}</div>
      </main>
    </>
  );
}

export const PageSkeleton = () => (
  <Page>
    <Skeleton />
  </Page>
);

export function Title({
  children,
  action,
  sub,
}: {
  children: ReactNode;
  action?: ReactNode;
  sub?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
      <div className="min-w-0">
        <h1 className="text-xl font-semibold tracking-tight break-words text-primary">{children}</h1>
        {sub && <div className="mt-1 text-sm text-secondary">{sub}</div>}
      </div>
      {action}
    </div>
  );
}

export function CopyCode({ code }: { code: string }) {
  const [result, setResult] = useState<"" | "Copiado" | "Cópialo a mano">("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setResult("Copiado");
    } catch {
      setResult("Cópialo a mano"); // sin permiso, o página servida sin HTTPS
    }
    setTimeout(() => setResult(""), 2000);
  }
  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded border border-line bg-base pl-3">
      <code className="font-mono text-sm tracking-wider text-primary select-all">{code}</code>
      <Button
        variant="ghost"
        className="px-2 text-xs"
        onClick={copy}
        icon={result === "Copiado" ? <CheckIcon className="text-ok" /> : <CopyIcon />}
        aria-label={result ? undefined : `Copiar el código ${code}`}
      >
        <span aria-live="polite">{result || "Copiar"}</span>
      </Button>
    </span>
  );
}

export function Tabs<T extends string>({
  label,
  tabs,
  value,
  onChange,
}: {
  label: string;
  tabs: { id: T; label: ReactNode }[];
  value: T;
  onChange: (id: T) => void;
}) {
  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const i = (tabs.findIndex((t) => t.id === value) + step + tabs.length) % tabs.length;
    onChange(tabs[i].id);
    (e.currentTarget.children[i] as HTMLElement).focus();
  }
  return (
    <div
      role="tablist"
      aria-label={label}
      onKeyDown={onKeyDown}
      className="flex h-10 shrink-0 items-stretch gap-4 overflow-x-auto overflow-y-hidden border-b border-line px-4"
    >
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={t.id === value}
          tabIndex={t.id === value ? 0 : -1}
          onClick={() => onChange(t.id)}
          className={`shrink-0 border-b-2 text-sm whitespace-nowrap transition-colors focus-visible:outline-offset-[-2px] ${
            t.id === value
              ? "border-accent text-primary"
              : "border-transparent text-secondary hover:text-primary"
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

/** Texto de estudiantes, docentes o IA: siempre como texto plano, con scroll propio. */
export function Output({ label, text, tone = "text-primary" }: { label: string; text: string; tone?: string }) {
  return (
    <div className="min-w-0">
      <div className="mb-1 text-xs text-secondary">{label}</div>
      <pre
        tabIndex={0}
        aria-label={label}
        className={`max-h-60 overflow-auto rounded border border-line bg-base px-3 py-2 font-mono text-[13px] ${tone}`}
      >
        {text || <span className="text-secondary">(vacío)</span>}
      </pre>
    </div>
  );
}

/** Navegación entre las secciones de un rol (ADMIN, propietario). */
export function SectionNav({ label, links }: { label: string; links: { href: string; label: string }[] }) {
  const path = usePathname();
  return (
    <nav aria-label={label} className="flex gap-5 overflow-x-auto border-b border-line text-sm">
      {links.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          aria-current={path === l.href ? "page" : undefined}
          className={`-mb-px shrink-0 border-b-2 pb-2.5 whitespace-nowrap transition-colors ${
            path === l.href ? "border-accent text-primary" : "border-transparent text-secondary hover:text-primary"
          }`}
        >
          {l.label}
        </Link>
      ))}
    </nav>
  );
}

/** Pregunta en línea antes de una acción que no se deshace sola (sin modales). */
export function Confirm({
  children,
  confirm,
  busy,
  onConfirm,
  onCancel,
}: {
  children: ReactNode;
  confirm: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Notice
      tone="warn"
      action={
        <span className="flex gap-2">
          <Button variant="primary" onClick={onConfirm} disabled={busy}>
            {confirm}
          </Button>
          <Button variant="ghost" onClick={onCancel} disabled={busy}>
            Cancelar
          </Button>
        </span>
      }
    >
      {children}
    </Notice>
  );
}
