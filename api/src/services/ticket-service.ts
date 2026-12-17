import { HttpError } from "../errors/http-error";
import type { TicketRepository } from "../repositories/ticket-repository";
import type { AuthenticatedUser } from "../types/authenticated-user";
import {
  suggestBranchName,
  suggestBranchType,
  suggestCommitType,
} from "../utils/ticket-suggestions";
import {
  validateCreateTicketInput,
  validateTicketStatusInput,
  validateUpdateTicketInput,
} from "../validation/ticket";
import {
  assertCanDeleteTicket,
  assertCanRegenerateTicketSuggestions,
  assertCanUpdateTicket,
  assertCanUpdateTicketStatus,
} from "./ticket-authorization";
import { findTicketOrFail, parseTicketId, toTicketResponse, type TicketResponse } from "./ticket-data";

type TicketCreationRepository = Pick<TicketRepository, "create">;

// Valida la solicitud, agrega el autor autenticado y completa las sugerencias que no envió el cliente.
export class CreateTicketService {
  constructor(private readonly ticketRepository: TicketCreationRepository) {}

  async execute(input: unknown, actor: AuthenticatedUser): Promise<TicketResponse> {
    if (!actor || !Number.isSafeInteger(actor.id) || actor.id <= 0) {
      throw new HttpError(
        401,
        "USUARIO_NO_AUTENTICADO",
        "Se requiere iniciar sesión para crear tickets.",
      );
    }

    const ticketInput = validateCreateTicketInput(input);
    // La creación aplica la misma restricción de autoasignación que la edición.
    if (actor.role !== "admin" && ticketInput.assigneeId != null && ticketInput.assigneeId !== actor.id) {
      throw new HttpError(403, "PERMISO_DENEGADO", "Solo podés asignarte el ticket a vos mismo.");
    }
    const ticket = await this.ticketRepository.create({
      ...ticketInput,
      createdById: actor.id,
      branchType:
        ticketInput.branchType === undefined
          ? suggestBranchType(ticketInput.type)
          : ticketInput.branchType,
      branchName:
        ticketInput.branchName === undefined
          ? suggestBranchName(ticketInput.type, ticketInput.title)
          : ticketInput.branchName,
      commitType:
        ticketInput.commitType === undefined
          ? suggestCommitType(ticketInput.type)
          : ticketInput.commitType,
      commitScope: ticketInput.commitScope ?? null,
      commitDescription:
        ticketInput.commitDescription === undefined
          ? ticketInput.title
          : ticketInput.commitDescription,
    });
    return toTicketResponse(ticket);
  }
}

// Actualiza un ticket existente sin recalcular las sugerencias que ya fueron guardadas.
export class UpdateTicketService {
  constructor(private readonly ticketRepository: Pick<TicketRepository, "findById" | "update">) {}

  async execute(
    idValue: unknown,
    input: unknown,
    actor: AuthenticatedUser,
  ): Promise<TicketResponse> {
    const id = parseTicketId(idValue);
    const changes = validateUpdateTicketInput(input);
    const ticket = await findTicketOrFail(this.ticketRepository, id);

    assertCanUpdateTicket(ticket, changes, actor);

    const updated = await this.ticketRepository.update(ticket, changes);
    return toTicketResponse(updated);
  }
}

// Regenera las sugerencias solo cuando se invoca esta operación explícita.
export class RegenerateTicketSuggestionsService {
  constructor(private readonly ticketRepository: Pick<TicketRepository, "findById" | "update">) {}

  async execute(idValue: unknown, actor: AuthenticatedUser): Promise<TicketResponse> {
    const id = parseTicketId(idValue);
    const ticket = await findTicketOrFail(this.ticketRepository, id);

    assertCanRegenerateTicketSuggestions(ticket, actor);

    // Calcula a partir del tipo y título actuales; conserva commitScope y los demás campos.
    const updated = await this.ticketRepository.update(ticket, {
      branchType: suggestBranchType(ticket.type),
      branchName: suggestBranchName(ticket.type, ticket.title),
      commitType: suggestCommitType(ticket.type),
      commitDescription: ticket.title,
    });
    return toTicketResponse(updated);
  }
}

// Cambia solo el estado; si un desarrollador toma un ticket libre, también queda asignado a sí mismo.
export class UpdateTicketStatusService {
  constructor(private readonly ticketRepository: Pick<TicketRepository, "findById" | "update">) {}

  async execute(
    idValue: unknown,
    input: unknown,
    actor: AuthenticatedUser,
  ): Promise<TicketResponse> {
    const id = parseTicketId(idValue);
    const status = validateTicketStatusInput(input);
    const ticket = await findTicketOrFail(this.ticketRepository, id);

    assertCanUpdateTicketStatus(ticket, actor);

    // Al actuar sobre un ticket libre, el desarrollador autenticado lo toma además de cambiar su estado.
    const changes = {
      status,
      ...(actor.role !== "admin" && ticket.assigneeId === null ? { assigneeId: actor.id } : {}),
    };
    const updated = await this.ticketRepository.update(ticket, changes);
    return toTicketResponse(updated);
  }
}

// Elimina tickets únicamente cuando la solicitud proviene de un administrador.
export class DeleteTicketService {
  constructor(private readonly ticketRepository: Pick<TicketRepository, "findById" | "delete">) {}

  async execute(idValue: unknown, actor: AuthenticatedUser): Promise<{ message: string }> {
    // Comprueba permisos antes de consultar el ID para no exponer tickets a desarrolladores.
    assertCanDeleteTicket(actor);

    const id = parseTicketId(idValue);
    const ticket = await findTicketOrFail(this.ticketRepository, id);

    await this.ticketRepository.delete(ticket);
    return { message: "Ticket eliminado correctamente." };
  }
}
