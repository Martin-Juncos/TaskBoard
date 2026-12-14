import { redirect } from "next/navigation";
import { getSessionUser } from "../../lib/session";

// Esta pantalla privada se valida en el servidor; el tablero real llegará en el próximo bloque.
export default async function PrivateBoardPage() {
  let user;
  try {
    user = await getSessionUser();
  } catch {
    return <main id="contenido" className="mx-auto max-w-4xl px-5 py-12"><h1 className="text-2xl font-bold">No se pudo comprobar tu sesión</h1><p className="mt-3">Verificá que el backend esté encendido y volvé a intentar.</p></main>;
  }
  if (!user) redirect("/login");
  return <main id="contenido" className="mx-auto max-w-4xl px-5 py-12"><h1 className="text-2xl font-bold">Hola, {user.name}</h1><p className="mt-3 text-[var(--color-muted)]">Tu sesión está activa. El tablero con tickets reales se incorporará en el próximo bloque.</p></main>;
}
