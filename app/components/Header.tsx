"use client";
import type { ReactNode } from "react";
import Link from "next/link";
import Button from "./Button";
import { LogoMark, LogoutIcon } from "./icons";
import { HOME, logout, useSession } from "../lib/session";

export type Crumb = { label: string; href?: string };

export default function Header({ crumbs = [], right }: { crumbs?: Crumb[]; right?: ReactNode }) {
  const session = useSession();
  return (
    <header className="flex min-h-14 shrink-0 flex-wrap items-center gap-x-4 border-b border-line bg-base px-4">
      <Link href={session ? HOME[session.user.role] : "/"} className="flex h-14 shrink-0 items-center gap-2" aria-label="GradeFlow, inicio">
        <LogoMark />
        <span className="font-mono text-sm font-semibold tracking-tight text-primary">
          grade<span className="text-accent">flow</span>
        </span>
      </Link>
      {crumbs.length > 0 && (
        <nav
          aria-label="Ubicación"
          className="order-last w-full min-w-0 pb-3 font-mono text-xs text-secondary md:order-none md:w-auto md:flex-1 md:pb-0"
        >
          <ol className="flex min-w-0 md:justify-center">
            {crumbs.map((c, i) => (
              <li key={i} className={c.href ? "shrink-0" : "min-w-0 truncate"}>
                {i > 0 && (
                  <span aria-hidden className="px-2 text-gutter">
                    /
                  </span>
                )}
                {c.href ? (
                  <Link href={c.href} className="transition-colors hover:text-primary">
                    {c.label}
                  </Link>
                ) : (
                  <span aria-current="page" className="text-primary">
                    {c.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
      )}
      <div className="ml-auto flex shrink-0 items-center gap-2">
        {right}
        {session && (
          <>
            <span className="hidden max-w-56 truncate text-sm text-secondary lg:block">
              {session.user.fullName}
              {session.organization && <span className="text-gutter"> · {session.organization.name}</span>}
            </span>
            <Button
              variant="ghost"
              className="px-2"
              icon={<LogoutIcon />}
              onClick={logout}
              aria-label="Cerrar sesión"
              title="Cerrar sesión"
            />
          </>
        )}
      </div>
    </header>
  );
}
