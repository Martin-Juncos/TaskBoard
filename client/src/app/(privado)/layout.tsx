import type { ReactNode } from "react";
import { SiteHeader } from "../../components/site-header";

// La navegación del tablero solo acompaña a las pantallas privadas.
export default function PrivateLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a href="#contenido" className="absolute left-4 top-2 z-50 -translate-y-20 rounded-lg bg-white px-4 py-2 font-semibold text-[var(--color-ink)] shadow focus:translate-y-0">Saltar al contenido</a>
      <SiteHeader />
      {children}
    </>
  );
}
