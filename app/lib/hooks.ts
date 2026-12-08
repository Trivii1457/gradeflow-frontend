"use client";
import { useCallback, useEffect, useState, type SubmitEvent } from "react";
import { api, type SubmissionView } from "./api";
import { ApiError, formErrors, type Errors } from "./errors";
import { isActive, pollDelay } from "./rules";
import { getSession } from "./session";

const REFRESH_MS = 8000;

/**
 * GET con recarga. Next conserva las rutas ocultas y vuelve a ejecutar sus efectos al
 * mostrarlas, así que volver a una pantalla refresca sus datos sin perder lo pintado.
 * `at` es el momento de la última respuesta. Con path null no pide nada.
 */
export function useGet<T>(path: string | null, refreshWhile?: (data: T) => boolean) {
  const [state, setState] = useState<{ path: string | null; data?: T; error?: unknown; at: number }>(
    { path, at: 0 },
  );
  const [run, setRun] = useState(0);

  useEffect(() => {
    if (path === null) return;
    let alive = true;
    api<T>("GET", path).then(
      (data) => alive && setState({ path, data, at: Date.now() }),
      (error: unknown) =>
        alive &&
        setState((s) => ({ path, data: s.path === path ? s.data : undefined, error, at: Date.now() })),
    );
    return () => {
      alive = false;
    };
  }, [path, run]);

  const current = state.path === path ? state : { path, at: 0 };
  const refresh = current.data !== undefined && !!refreshWhile?.(current.data);
  useEffect(() => {
    if (!refresh) return;
    const timer = setTimeout(() => setRun((n) => n + 1), REFRESH_MS);
    return () => clearTimeout(timer);
  }, [refresh, state]);

  const reload = useCallback(() => {
    setState((s) => ({ ...s, error: undefined }));
    setRun((n) => n + 1);
  }, []);
  const setData = (data: T) => setState({ path, data, at: Date.now() });

  return { data: current.data, error: current.error, at: current.at, reload, setData };
}

type Poll = {
  id: string;
  at: number;
  view?: SubmissionView;
  error?: unknown;
  /** Tres fallos de red seguidos; se sigue intentando. */
  offline?: boolean;
  /** Pasaron 5 minutos sin estado final; se dejó de consultar. */
  expired?: boolean;
};

/** Sigue una entrega hasta un estado final con la política de §5. */
export function useSubmission(id: string) {
  const [state, setState] = useState<Poll>({ id, at: 0 });
  const [run, setRun] = useState(0);

  useEffect(() => {
    let alive = true;
    let timer: ReturnType<typeof setTimeout>;
    let fails = 0;
    let shown = "";
    const started = Date.now();

    async function tick() {
      try {
        const view = await api<SubmissionView>("GET", `/submissions/${encodeURIComponent(id)}`);
        if (!alive) return;
        if (fails > 0 || shown !== view.status) setState({ id, view, at: Date.now() });
        shown = view.status;
        fails = 0;
        if (!isActive(view.status)) return;
      } catch (error) {
        if (!alive) return;
        const transient = error instanceof ApiError && (error.status === 0 || error.status >= 500);
        if (!transient) return setState({ id, error, at: Date.now() });
        if (++fails >= 3) setState((s) => ({ ...s, id, offline: true }));
      }
      const delay = pollDelay(Date.now() - started, document.hidden);
      if (delay === null) return setState((s) => ({ ...s, expired: true }));
      timer = setTimeout(tick, delay);
    }
    tick();
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [id, run]);

  const restart = useCallback(() => {
    setState((s) => ({ id: s.id, view: s.view, at: s.at }));
    setRun((n) => n + 1);
  }, []);
  return { ...(state.id === id ? state : { id, at: 0 } as Poll), restart };
}

/** Borrador en sessionStorage: sobrevive a recargar y a una sesión vencida. null = sin cambios. */
export function useDraft<T>(name: string) {
  const key = `gradeflow.draft.${getSession()?.user.id}.${name}`;
  const [draft, setState] = useState<T | null>(() => {
    try {
      return JSON.parse(sessionStorage.getItem(key) ?? "null") as T | null;
    } catch {
      return null;
    }
  });
  function setDraft(value: T | null) {
    setState(value);
    try {
      if (value === null) sessionStorage.removeItem(key);
      else sessionStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* almacenamiento lleno o no disponible: el borrador sigue en memoria */
    }
  }
  return [draft, setDraft] as const;
}

/** Formulario no controlado: valida, envía, reparte los errores y enfoca el primero. */
export function useForm(
  check: (values: Record<string, string>) => Record<string, string | undefined>,
  send: (values: Record<string, string>) => Promise<Errors | void>,
) {
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const form = e.currentTarget;
    const values = Object.fromEntries(new FormData(form)) as Record<string, string>;
    let next = Object.fromEntries(Object.entries(check(values)).filter((e) => e[1])) as Errors;
    if (Object.keys(next).length === 0) {
      setBusy(true);
      try {
        next = (await send(values)) ?? {};
        if (Object.keys(next).length === 0) form.reset();
      } catch (err) {
        next = formErrors(err);
      }
      setBusy(false);
    }
    setErrors(next);
    const first = Array.from(form.elements).find(
      (el) => el instanceof HTMLElement && next[el.getAttribute("name") ?? "-"],
    );
    if (first instanceof HTMLElement) first.focus();
  }

  return { errors, busy, onSubmit };
}

export const required = (value: string, max = 255): string | undefined =>
  !value.trim()
    ? "Este campo es obligatorio."
    : value.length > max
      ? `Máximo ${max} caracteres.`
      : undefined;
