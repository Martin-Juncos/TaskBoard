import { redirect } from "next/navigation";
import { getSessionUser } from "../../../lib/session";
import { TicketBoard } from "../../../components/ticket-board";
// Comprueba la sesión antes de entregar la pantalla privada.
export default async function PrivateBoardPage() {
  let user;
  try { user = await getSessionUser(); }
  catch { return <main id="contenido" className="p-8"><h1>No se pudo comprobar tu sesión</h1><p>Verificá el backend y recargá para reintentar.</p></main>; }
  if (!user) redirect("/login");
  return <TicketBoard userId={user.id} />;
}
