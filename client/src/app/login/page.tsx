import type { Metadata } from "next";
import { AuthForm } from "../../components/auth-form";

export const metadata: Metadata = { title: "Ingresar | TaskBoard" };

// Centra el acceso en el formulario, sin navegación privada.
export default function LoginPage() {
  return <AuthForm mode="login" />;
}
