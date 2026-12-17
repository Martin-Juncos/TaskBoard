import type { Metadata } from "next";
import type { ReactNode } from "react";
import localFont from "next/font/local";
import "./globals.css";

const spaceMono = localFont({
  src: [
    { path: "../../public/fonts/space-mono-regular.ttf", weight: "400", style: "normal" },
    { path: "../../public/fonts/space-mono-bold.ttf", weight: "700", style: "normal" },
  ],
  variable: "--font-space-mono",
  display: "swap",
});

// Identifica la aplicación sin depender de fuentes ni servicios externos.
export const metadata: Metadata = {
  title: "TaskBoard",
  description: "Tablero de tickets de desarrollo de software.",
  icons: { icon: "/taskboard-icon.png" },
};

// Mantiene el idioma español como base accesible para todas las páginas.
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" className={spaceMono.variable}>
      <body>{children}</body>
    </html>
  );
}
