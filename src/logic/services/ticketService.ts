import { NotFoundError, type Ticket } from "../../domain/index.js";
import type { Clock } from "../interfaces/clock.js";
import type { TicketRepository } from "../interfaces/ticketRepository.js";

export class TicketService {
  constructor(
    private readonly tickets: TicketRepository,
    private readonly clock: Clock,
  ) {}

  getOpenTickets(): Promise<Ticket[]> {
    return this.tickets.getOpen();
  }

  async markDone(ticketId: number): Promise<void> {
    const openTickets = await this.tickets.getOpen();
    const ticket = openTickets.find((candidate) => candidate.id === ticketId);
    if (ticket === undefined) {
      throw new NotFoundError("Deze bon bestaat niet of is al klaar gemeld.");
    }
    const now = this.clock.now();
    ticket.markDone(now);
    await this.tickets.markDone(ticket.id, now);
  }
}
