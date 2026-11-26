import { DiningTable, Order, type OrderLine } from "../domain/index.js";
import type { OpenTable, OrderRepository } from "../logic/index.js";
import type { Database } from "./database.js";
import { OrderLineReader } from "./orderLineReader.js";

interface OpenTableRow {
  DiningTableId: number;
  OpenedAt: Date;
  HasPendingLines: boolean;
}

interface OrderRow {
  Id: number;
  OpenedAt: Date;
  TableId: number;
  TableName: string;
}

interface InsertedLineRow {
  Id: number;
}

export class SqlOrderRepository implements OrderRepository {
  private readonly lines: OrderLineReader;

  constructor(private readonly database: Database) {
    this.lines = new OrderLineReader(database);
  }

  async getOpenTables(): Promise<OpenTable[]> {
    const rows = await this.database.query<OpenTableRow>(
      `SELECT o.DiningTableId, o.OpenedAt,
              CAST(CASE WHEN EXISTS (SELECT 1 FROM OrderLine l WHERE l.TableOrderId = o.Id AND l.TicketId IS NULL)
                        THEN 1 ELSE 0 END AS bit) AS HasPendingLines
       FROM TableOrder o
       WHERE o.ClosedAt IS NULL`,
    );
    return rows.map((row) => ({
      tableId: row.DiningTableId,
      openedAt: row.OpenedAt,
      hasPendingLines: row.HasPendingLines,
    }));
  }

  async findOpenByTable(tableId: number): Promise<Order | null> {
    const [row] = await this.database.query<OrderRow>(
      `SELECT o.Id, o.OpenedAt, t.Id AS TableId, t.Name AS TableName
       FROM TableOrder o
       JOIN DiningTable t ON t.Id = o.DiningTableId
       WHERE o.DiningTableId = @TableId AND o.ClosedAt IS NULL`,
      { TableId: tableId },
    );
    if (row === undefined) {
      return null;
    }
    const table = new DiningTable(row.TableId, row.TableName);
    return new Order(row.Id, table, row.OpenedAt, await this.lines.forOrder(row.Id));
  }

  async open(tableId: number, openedAt: Date): Promise<void> {
    await this.database.query(
      `INSERT INTO TableOrder (DiningTableId, OpenedAt)
       SELECT @TableId, @OpenedAt
       WHERE NOT EXISTS (SELECT 1 FROM TableOrder WHERE DiningTableId = @TableId AND ClosedAt IS NULL)`,
      { TableId: tableId, OpenedAt: openedAt },
    );
  }

  async addLine(orderId: number, line: OrderLine): Promise<void> {
    await this.database.inTransaction(async (transaction) => {
      const [inserted] = await transaction.query<InsertedLineRow>(
        `INSERT INTO OrderLine (TableOrderId, LineNumber, ProductId, Quantity, UnitPrice, Note)
         OUTPUT INSERTED.Id
         VALUES (@OrderId, @LineNumber, @ProductId, @Quantity, @UnitPrice, @Note)`,
        {
          OrderId: orderId,
          LineNumber: line.number,
          ProductId: line.product.id,
          Quantity: line.quantity,
          UnitPrice: line.unitPrice.toEuros(),
          Note: line.note,
        },
      );
      if (inserted === undefined) {
        throw new Error(`Inserting line ${line.number} of order ${orderId} returned no id.`);
      }
      for (const wish of line.wishes) {
        await transaction.query("INSERT INTO OrderLineWish (OrderLineId, WishId) VALUES (@OrderLineId, @WishId)", {
          OrderLineId: inserted.Id,
          WishId: wish.id,
        });
      }
    });
  }

  async removeLine(orderId: number, lineNumber: number): Promise<void> {
    await this.database.query(
      "DELETE FROM OrderLine WHERE TableOrderId = @OrderId AND LineNumber = @LineNumber AND TicketId IS NULL",
      { OrderId: orderId, LineNumber: lineNumber },
    );
  }

  async close(orderId: number, closedAt: Date): Promise<void> {
    await this.database.query("UPDATE TableOrder SET ClosedAt = @ClosedAt WHERE Id = @OrderId AND ClosedAt IS NULL", {
      OrderId: orderId,
      ClosedAt: closedAt,
    });
  }
}
