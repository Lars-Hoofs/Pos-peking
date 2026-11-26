import { DiningTable, Ticket } from "../domain/index.js";
import type { TicketRepository } from "../logic/index.js";
import type { Database } from "./database.js";
import { OrderLineReader } from "./orderLineReader.js";

interface TicketRow {
  Id: number;
  CreatedAt: Date;
  TableId: number;
  TableName: string;
}

interface InsertedTicketRow {
  Id: number;
}

export class SqlTicketRepository implements TicketRepository {
  private readonly lines: OrderLineReader;

  constructor(private readonly database: Database) {
    this.lines = new OrderLineReader(database);
  }

  async createForPendingLines(orderId: number, createdAt: Date): Promise<void> {
    await this.database.inTransaction(async (transaction) => {
      const [inserted] = await transaction.query<InsertedTicketRow>(
        "INSERT INTO Ticket (TableOrderId, CreatedAt) OUTPUT INSERTED.Id VALUES (@OrderId, @CreatedAt)",
        { OrderId: orderId, CreatedAt: createdAt },
      );
      if (inserted === undefined) {
        throw new Error(`Inserting a ticket for order ${orderId} returned no id.`);
      }
      await transaction.query(
        "UPDATE OrderLine SET TicketId = @TicketId WHERE TableOrderId = @OrderId AND TicketId IS NULL",
        { TicketId: inserted.Id, OrderId: orderId },
      );
    });
  }

  async getOpen(): Promise<Ticket[]> {
    const [rows, linesByTicket] = await Promise.all([
      this.database.query<TicketRow>(
        `SELECT k.Id, k.CreatedAt, t.Id AS TableId, t.Name AS TableName
         FROM Ticket k
         JOIN TableOrder o ON o.Id = k.TableOrderId
         JOIN DiningTable t ON t.Id = o.DiningTableId
         WHERE k.DoneAt IS NULL
         ORDER BY k.CreatedAt, k.Id`,
      ),
      this.lines.forOpenTickets(),
    ]);
    return rows.map((row) => {
      const table = new DiningTable(row.TableId, row.TableName);
      return new Ticket(row.Id, table, row.CreatedAt, linesByTicket.get(row.Id) ?? [], null);
    });
  }

  async markDone(ticketId: number, doneAt: Date): Promise<void> {
    await this.database.query("UPDATE Ticket SET DoneAt = @DoneAt WHERE Id = @TicketId AND DoneAt IS NULL", {
      TicketId: ticketId,
      DoneAt: doneAt,
    });
  }
}
