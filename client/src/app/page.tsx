import { redirect } from "next/navigation";
// La portada conduce al tablero privado; ya no muestra datos ficticios.
export default function HomePage() { redirect("/mi-tablero"); }
