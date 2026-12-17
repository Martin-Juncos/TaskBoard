import Link from "next/link";
import { getSessionUser } from "../lib/session";
import { LogoutButton } from "./logout-button";

// Ofrece un solo acceso a cada sección del espacio privado.
export async function SiteHeader() {
  const user = await getSessionUser().catch(() => null);
  if (!user) return null;

  return (
    <header className="border-b border-[var(--color-border)] bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <div className="flex items-center gap-3 font-bold tracking-tight text-[var(--color-ink)]">
          <span aria-hidden="true" className="grid size-9 place-items-center rounded-xl bg-[var(--color-brand)] text-white">T</span>
          <span>TaskBoard</span>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm font-medium sm:gap-5">
          <nav aria-label="Navegación principal" className="flex items-center gap-2">
            <Link href="/mi-tablero" className="rounded-lg px-3 py-2 hover:bg-slate-50">Tablero</Link>
            <Link href="/usuarios" className="rounded-lg px-3 py-2 hover:bg-slate-50">Usuarios</Link>
          </nav>
          <span className="hidden text-[var(--color-muted)] sm:inline">{user.name}</span>
          <LogoutButton />
        </div>
      </div>
    </header>
  );
}
