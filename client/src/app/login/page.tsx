import type { Metadata } from "next";
import { AuthForm } from "../../components/auth-form";

export const metadata: Metadata = { title: "Ingresar | TaskBoard" };

// Presenta el acceso visual mientras la autenticación queda para un bloque posterior.
export default function LoginPage() {
  return <AuthForm mode="login" />;
}
