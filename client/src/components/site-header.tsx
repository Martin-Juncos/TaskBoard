import Link from "next/link";
import { FiGrid, FiUsers } from "react-icons/fi";
import { getSessionUser } from "../lib/session";
import { LogoutButton } from "./logout-button";
import { TaskBoardName } from "./taskboard-name";

// Ofrece un solo acceso a cada sección del espacio privado.
export async function SiteHeader() {
  const user = await getSessionUser().catch(() => null);
  if (!user) return null;

  return (
    <header className="border-b-2 border-[var(--color-border)] bg-[var(--color-canvas)]">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <div className="flex items-center gap-3 font-bold tracking-tight text-[var(--color-ink)]">
          <img src="/taskboard-icon.png" alt="" aria-hidden="true" width="40" height="40" className="size-10 object-contain" />
          <TaskBoardName className="text-2xl sm:text-[1.75rem]" />
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm font-medium sm:gap-5">
          <nav aria-label="Navegación principal" className="flex items-center gap-2">
            <Link href="/mi-tablero" className="inline-flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-slate-50"><FiGrid aria-hidden="true" />Tablero</Link>
            <Link href="/usuarios" className="inline-flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-slate-50"><FiUsers aria-hidden="true" />Usuarios</Link>
          </nav>
          <span className="hidden text-base font-bold text-[var(--color-muted)] sm:inline">{user.name}</span>
          <LogoutButton />
        </div>
      </div>
    </header>
  );
}
