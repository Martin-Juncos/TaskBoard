import type { Metadata } from "next";
import { AuthForm } from "../../components/auth-form";

export const metadata: Metadata = { title: "Crear cuenta | TaskBoard" };

// Permite crear una cuenta antes de iniciar sesión.
export default function RegisterPage() {
  return <AuthForm mode="register" />;
}
