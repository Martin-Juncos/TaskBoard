import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SiteHeader } from "../components/site-header";
import "./globals.css";

// Identifica la aplicación sin depender de fuentes ni servicios externos.
export const metadata: Metadata = {
  title: "TaskBoard",
  description: "Tablero de tickets de desarrollo de software.",
};

// Mantiene el idioma español como base accesible para todas las páginas.
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body>
        <a href="#contenido" className="absolute left-4 top-2 z-50 -translate-y-20 rounded-lg bg-white px-4 py-2 font-semibold text-[var(--color-ink)] shadow focus:translate-y-0">Saltar al contenido</a>
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
