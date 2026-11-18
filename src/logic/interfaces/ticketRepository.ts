import type { Ticket } from "../../domain/index.js";

export interface TicketRepository {
  createForPendingLines(orderId: number, createdAt: Date): Promise<void>;
  getOpen(): Promise<Ticket[]>;
  markDone(ticketId: number, doneAt: Date): Promise<void>;
}
