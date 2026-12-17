import { redirect } from "next/navigation";
import { getSessionUser } from "../../../lib/session";
import { UserList } from "../../../components/user-list";
// La autorización definitiva de los cambios permanece en el servicio de la API.
export default async function UsersPage() {
  let user;
  try { user = await getSessionUser(); }
  catch { return <main id="contenido" className="p-8"><h1>Backend no disponible</h1><p>Verificá la conexión y recargá para reintentar.</p></main>; }
  if (!user) redirect("/login");
  return <UserList actor={user} />;
}
