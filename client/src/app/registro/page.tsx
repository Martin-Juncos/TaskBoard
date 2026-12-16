import type { Metadata } from "next";
import { AuthForm } from "../../components/auth-form";

export const metadata: Metadata = { title: "Crear cuenta | TaskBoard" };

// Presenta el registro visual sin enviar datos ni crear una sesión.
export default function RegisterPage() {
  return <AuthForm mode="register" />;
}
