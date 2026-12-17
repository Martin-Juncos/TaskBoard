import { redirect } from "next/navigation";
import { getSessionUser } from "../../../../lib/session";
import { TicketEditor } from "../../../../components/ticket-editor";
// nuevo comparte la pantalla con detalle/edición sin duplicar el formulario.
export default async function TicketPage({ params }: { params: Promise<{ id: string }> }) {
  let user;
  try { user = await getSessionUser(); }
  catch { return <main id="contenido" className="p-8"><h1>Backend no disponible</h1><p>Verificá la conexión y recargá para reintentar.</p></main>; }
  if (!user) redirect("/login");
  const { id } = await params;
  return <TicketEditor id={id === "nuevo" ? undefined : id} user={user} />;
}
