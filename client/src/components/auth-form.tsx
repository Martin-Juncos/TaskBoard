"use client";

import Link from "next/link";
import Image from "next/image";
import { useRef, useState, type FormEvent } from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { TaskBoardName } from "./taskboard-name";

type AuthFormProps = {
  mode: "login" | "register";
};

// Envía credenciales a Next, nunca directamente a la API ni al almacenamiento del navegador.
export function AuthForm({ mode }: AuthFormProps) {
  const isRegister = mode === "register";
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const inFlight = useRef(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    inFlight.current = true;
    // Conserva el formulario antes del await: React libera currentTarget al terminar el evento.
    const form = event.currentTarget;
    setBusy(true);
    setMessage("");
    const values = new FormData(form);
    const body = { email: String(values.get("email") ?? "").trim(), password: String(values.get("password") ?? ""), ...(isRegister ? { name: String(values.get("name") ?? "").trim() } : {}) };
    try {
      const response = await fetch(isRegister ? "/api/auth/register" : "/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await response.json();
      if (!response.ok) {
        setMessage(data.error?.message ?? "No se pudo completar la solicitud.");
      } else if (isRegister) {
        setMessage("Cuenta creada correctamente. Ahora podés ingresar.");
        form.reset();
        setShowPassword(false);
      } else {
        window.location.assign("/mi-tablero");
      }
    } catch {
      setMessage("No se pudo conectar. Intentá de nuevo cuando el servidor esté disponible.");
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  return (
    <main id="contenido" className="mx-auto flex min-h-dvh max-w-7xl items-center justify-center px-5 py-8 sm:px-8 sm:py-12">
        <section aria-labelledby="auth-title" className="w-full max-w-md border-2 border-[var(--color-border)] bg-white p-7 sm:p-9">
        <div className="mb-6 flex items-center justify-center gap-3">
          <Image src="/taskboard-icon.png" alt="" aria-hidden="true" width={48} height={48} className="size-12 object-contain" priority />
          <TaskBoardName className="text-2xl font-bold tracking-tight text-[var(--color-ink)] sm:text-3xl" />
        </div>
        <h1 id="auth-title" className="mt-3 text-2xl font-bold tracking-tight">{isRegister ? "Crear una cuenta" : "Qué bueno verte de nuevo"}</h1>
        <p className="mt-2 text-sm leading-6 text-[var(--color-muted)]">{isRegister ? "Organizá tus primeros tickets de desarrollo." : "Ingresá para continuar con tus tickets."}</p>
        <form onSubmit={submit} className="mt-7 space-y-5">
          {isRegister && <TextField id="name" label="Nombre" autoComplete="name" />}
          <TextField id="email" label="Correo electrónico" type="email" autoComplete="email" />
          <div className="space-y-2">
            <label htmlFor="password" className="block text-sm font-medium">Contraseña</label>
            <div className="relative">
              {/* Alternar el tipo mantiene el valor y no envía el formulario. */}
              <input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete={isRegister ? "new-password" : "current-password"} required className="w-full rounded-lg border border-[var(--color-border)] bg-white py-3 pl-3.5 pr-12 text-sm [&::-ms-reveal]:hidden" />
              <button type="button" onClick={() => setShowPassword(visible => !visible)} aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"} aria-controls="password" className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-[var(--color-muted)] hover:bg-slate-100 hover:text-black">
                {showPassword ? <FiEyeOff aria-hidden="true" size={18} /> : <FiEye aria-hidden="true" size={18} />}
              </button>
            </div>
          </div>
          <button type="submit" disabled={busy} className="w-full border-2 border-black bg-[var(--color-brand)] px-4 py-3 text-sm font-semibold text-white hover:bg-[var(--color-brand-dark)] disabled:opacity-50">
            {busy ? "Procesando…" : isRegister ? "Crear cuenta" : "Ingresar"}
          </button>
        </form>
        {message && <p role="status" className="mt-4 rounded-lg bg-slate-50 px-3 py-2 text-sm leading-5">{message}</p>}
        <p className="mt-5 text-center text-sm text-[var(--color-muted)]">
          {isRegister ? "¿Ya tenés cuenta? " : "¿Todavía no tenés cuenta? "}
          <Link href={isRegister ? "/login" : "/registro"} className="font-semibold text-[var(--color-brand)] underline underline-offset-4">{isRegister ? "Ingresá" : "Registrate"}</Link>
        </p>
      </section>
    </main>
  );
}

type TextFieldProps = {
  id: string;
  label: string;
  type?: "text" | "email";
  autoComplete: string;
};

// Asocia cada etiqueta con su campo para facilitar el uso con teclado y lector de pantalla.
function TextField({ id, label, type = "text", autoComplete }: TextFieldProps) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-medium">{label}</label>
      <input id={id} name={id} type={type} autoComplete={autoComplete} required className="w-full rounded-lg border border-[var(--color-border)] bg-white px-3.5 py-3 text-sm placeholder:text-slate-400" />
    </div>
  );
}
