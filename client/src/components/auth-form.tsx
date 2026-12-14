import Link from "next/link";

type AuthFormProps = {
  mode: "login" | "register";
};

// Muestra campos accesibles de demostración; los botones no envían datos a ningún servidor.
export function AuthForm({ mode }: AuthFormProps) {
  const isRegister = mode === "register";

  return (
    <main id="contenido" className="mx-auto flex min-h-[calc(100vh-73px)] max-w-7xl items-center justify-center px-5 py-12 sm:px-8">
      <section aria-labelledby="auth-title" className="w-full max-w-md rounded-2xl border border-[var(--color-border)] bg-white p-7 shadow-sm sm:p-9">
        <p className="text-sm font-semibold text-[var(--color-brand)]">TaskBoard · modo demostración</p>
        <h1 id="auth-title" className="mt-3 text-2xl font-bold tracking-tight">{isRegister ? "Crear una cuenta" : "Qué bueno verte de nuevo"}</h1>
        <p className="mt-2 text-sm leading-6 text-[var(--color-muted)]">{isRegister ? "Organizá tus primeros tickets de desarrollo." : "Ingresá para continuar con tus tickets."}</p>
        <form className="mt-7 space-y-5" aria-describedby="auth-notice">
          {isRegister && <TextField id="name" label="Nombre" autoComplete="name" />}
          <TextField id="email" label="Correo electrónico" type="email" autoComplete="email" />
          <TextField id="password" label="Contraseña" type="password" autoComplete={isRegister ? "new-password" : "current-password"} />
          <button type="button" className="w-full rounded-lg bg-[var(--color-brand)] px-4 py-3 text-sm font-semibold text-white hover:bg-[var(--color-brand-dark)]">
            {isRegister ? "Crear cuenta" : "Ingresar"}
          </button>
        </form>
        <p id="auth-notice" className="mt-4 rounded-lg bg-slate-50 px-3 py-2 text-xs leading-5 text-[var(--color-muted)]">Esta pantalla es visual: todavía no se envían ni se guardan tus datos.</p>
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
  type?: "text" | "email" | "password";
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
