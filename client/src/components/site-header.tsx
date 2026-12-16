import Link from "next/link";
import { getSessionUser } from "../lib/session";
import { LogoutButton } from "./logout-button";

// Mantiene accesibles y visibles las rutas principales en todas las pantallas.
export async function SiteHeader() {
  const user = await getSessionUser().catch(() => null);
  return (
    <header className="border-b border-[var(--color-border)] bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <Link href="/" className="flex items-center gap-3 rounded-lg font-bold tracking-tight text-[var(--color-ink)] no-underline">
          <span aria-hidden="true" className="grid size-9 place-items-center rounded-xl bg-[var(--color-brand)] text-white">T</span>
          <span>TaskBoard</span>
        </Link>
        <nav aria-label="Navegación principal" className="flex items-center gap-2 text-sm font-medium sm:gap-5">
          <Link href="/" className="rounded-lg px-3 py-2 text-[var(--color-muted)] no-underline hover:bg-slate-50 hover:text-[var(--color-ink)]">Tablero</Link>
          {user ? <><Link href="/mi-tablero" className="rounded-lg px-3 py-2 text-[var(--color-ink)]">Mi espacio</Link><Link href="/usuarios" className="rounded-lg px-3 py-2">Usuarios</Link><span className="hidden text-[var(--color-muted)] sm:inline">{user.name}</span><LogoutButton /></> : <><Link href="/login" className="rounded-lg px-3 py-2 text-[var(--color-muted)] no-underline hover:bg-slate-50 hover:text-[var(--color-ink)]">Ingresar</Link><Link href="/registro" className="rounded-lg bg-[var(--color-brand)] px-4 py-2.5 text-white no-underline hover:bg-[var(--color-brand-dark)]">Crear cuenta</Link></>}
        </nav>
      </div>
    </header>
  );
}
