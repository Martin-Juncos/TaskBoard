import type { Metadata } from "next";
import type { ReactNode } from "react";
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
      <body>{children}</body>
    </html>
  );
}
