import { HttpError } from "../errors/http-error";
import type { Ticket } from "../models/ticket";
import type { TicketRepository } from "../repositories/ticket-repository";
import type {
  BranchType,
  CommitType,
  TicketPriority,
  TicketStatus,
  TicketType,
} from "../types/ticket-enums";
import { calculateAlert, calculateCompleted } from "../utils/ticket-derived-fields";

// Define los campos públicos de ticket y agrega las propiedades que se calculan al consultar.
export interface TicketResponse {
  id: number;
  title: string;
  description: string | null;
  type: TicketType;
  priority: TicketPriority;
  status: TicketStatus;
  dueDate: string;
  createdById: number;
  assigneeId: number | null;
  branchType: BranchType | null;
  branchName: string | null;
  commitType: CommitType | null;
  commitScope: string | null;
  commitDescription: string | null;
  createdAt: Date;
  updatedAt: Date;
  completed: boolean;
  alert: boolean;
}

// Convierte el registro guardado en una respuesta que incluye sus propiedades calculadas.
export function toTicketResponse(ticket: Ticket): TicketResponse {
  const values = ticket.get({ plain: true });
  return {
    ...values,
    completed: calculateCompleted(values.status),
    alert: calculateAlert(values.dueDate, values.status),
  };
}

// Acepta solo identificadores decimales positivos para no ocultar rutas malformadas.
export function parseTicketId(value: unknown): number {
  const id = typeof value === "string" && /^\d+$/.test(value) ? Number(value) : NaN;
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new HttpError(400, "ID_INVALIDO", "El ID del ticket debe ser un entero positivo.");
  }
  return id;
}

// Mantiene el mismo resultado para todas las operaciones sobre tickets inexistentes.
export async function findTicketOrFail(repository: Pick<TicketRepository, "findById">, id: number): Promise<Ticket> {
  const ticket = await repository.findById(id);
  if (!ticket) throw new HttpError(404, "TICKET_NO_ENCONTRADO", "No se encontró el ticket solicitado.");
  return ticket;
}
