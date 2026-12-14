type TicketCardProps = {
  title: string;
  description: string;
  type: string;
  priority: string;
  dueDate: string;
  initials: string;
};

// Presenta el resumen de una tarea sin convertirlo todavía en un flujo editable.
export function TicketCard({ title, description, type, priority, dueDate, initials }: TicketCardProps) {
  return (
    <article className="rounded-xl border border-[var(--color-border)] bg-white p-4 shadow-sm shadow-slate-200/50">
      <div className="mb-3 flex flex-wrap items-center gap-2 text-xs font-semibold">
        <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-indigo-700">{type}</span>
        <span className="rounded-full bg-amber-50 px-2.5 py-1 text-amber-800">Prioridad {priority}</span>
      </div>
      <h3 className="text-sm leading-5 font-semibold">{title}</h3>
      <p className="mt-2 line-clamp-2 text-sm leading-5 text-[var(--color-muted)]">{description}</p>
      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-[var(--color-muted)]">
        <span>Vence {dueDate}</span>
        <span aria-label={`Responsable: ${initials}`} title={`Responsable: ${initials}`} className="grid size-7 place-items-center rounded-full bg-slate-100 font-semibold text-slate-700">{initials}</span>
      </div>
    </article>
  );
}
