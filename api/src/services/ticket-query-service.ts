import { HttpError } from "../errors/http-error";
import type { TicketRepository } from "../repositories/ticket-repository";
import type { TicketStatus } from "../types/ticket-enums";
import type { TicketRepositoryFilters } from "../types/ticket-filters";
import { validateTicketListFilters } from "../validation/ticket-search";
import { findTicketOrFail, parseTicketId, toTicketResponse, type TicketResponse } from "./ticket-data";

// Mantiene una columna por estado, incluso cuando no hay tickets en alguna de ellas.
export type TicketsByStatus = Record<TicketStatus, TicketResponse[]>;

type TicketReadRepository = Pick<TicketRepository, "findById" | "findAll">;

// Devuelve un ticket por ID y responde con 404 cuando no existe.
export class GetTicketService {
  constructor(private readonly ticketRepository: Pick<TicketReadRepository, "findById">) {}

  async execute(idValue: unknown): Promise<TicketResponse> {
    const id = parseTicketId(idValue);
    const ticket = await findTicketOrFail(this.ticketRepository, id);
    return toTicketResponse(ticket);
  }
}

// Valida búsqueda/filtros y calcula las propiedades derivadas de cada resultado.
export class ListTicketsService {
  constructor(private readonly ticketRepository: Pick<TicketReadRepository, "findAll">) {}

  async execute(
    filtersValue?: unknown,
    currentUserId?: number,
  ): Promise<TicketResponse[] | TicketsByStatus> {
    const filters = validateTicketListFilters(filtersValue);
    if (
      filters.mine &&
      (!Number.isSafeInteger(currentUserId) || !currentUserId || currentUserId <= 0)
    ) {
      throw new HttpError(
        401,
        "USUARIO_NO_AUTENTICADO",
        "Se requiere iniciar sesión para consultar mis tickets.",
      );
    }

    const { mine, groupBy, ...repositoryFilters } = filters;
    const resolvedFilters: TicketRepositoryFilters = {
      ...repositoryFilters,
      ...(mine ? { mineUserId: currentUserId } : {}),
    };
    const tickets = await this.ticketRepository.findAll(resolvedFilters);
    const response = tickets.map(toTicketResponse);
    if (groupBy !== "status") return response;

    // Agrupa después de filtrar para conservar el contrato del repositorio y todas las columnas Kanban.
    const grouped: TicketsByStatus = {
      pending: [],
      in_progress: [],
      in_review: [],
      completed: [],
      blocked: [],
    };
    for (const ticket of response) grouped[ticket.status].push(ticket);
    return grouped;
  }
}
