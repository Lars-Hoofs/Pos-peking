import { Category, Money, OrderLine, Product, Wish } from "../domain/index.js";
import type { SqlRunner } from "./database.js";

interface LineRow {
  LineId: number;
  TicketId: number | null;
  LineNumber: number;
  Quantity: number;
  UnitPrice: number;
  Note: string | null;
  ProductId: number;
  ProductName: string;
  ProductPrice: number;
  CategoryId: number;
  CategoryName: string;
  WishId: number | null;
  WishText: string | null;
  WishCategoryId: number | null;
}

interface LineWithWishes {
  row: LineRow;
  wishes: Wish[];
}

const selectLines = `
  SELECT l.Id AS LineId, l.TicketId, l.LineNumber, l.Quantity, l.UnitPrice, l.Note,
         p.Id AS ProductId, p.Name AS ProductName, p.Price AS ProductPrice,
         c.Id AS CategoryId, c.Name AS CategoryName,
         w.Id AS WishId, w.Text AS WishText, w.CategoryId AS WishCategoryId
  FROM OrderLine l
  JOIN Product p ON p.Id = l.ProductId
  JOIN Category c ON c.Id = p.CategoryId
  LEFT JOIN OrderLineWish lw ON lw.OrderLineId = l.Id
  LEFT JOIN Wish w ON w.Id = lw.WishId`;

const lineOrder = "ORDER BY l.LineNumber, w.Id";

export class OrderLineReader {
  constructor(private readonly database: SqlRunner) {}

  async forOrder(orderId: number): Promise<OrderLine[]> {
    const rows = await this.database.query<LineRow>(`${selectLines} WHERE l.TableOrderId = @OrderId ${lineOrder}`, {
      OrderId: orderId,
    });
    return groupByLine(rows).map(toOrderLine);
  }

  async forOpenTickets(): Promise<Map<number, OrderLine[]>> {
    const rows = await this.database.query<LineRow>(
      `${selectLines} WHERE l.TicketId IN (SELECT Id FROM Ticket WHERE DoneAt IS NULL) ${lineOrder}`,
    );
    const linesByTicket = new Map<number, OrderLine[]>();
    for (const line of groupByLine(rows)) {
      if (line.row.TicketId !== null) {
        const lines = linesByTicket.get(line.row.TicketId) ?? [];
        lines.push(toOrderLine(line));
        linesByTicket.set(line.row.TicketId, lines);
      }
    }
    return linesByTicket;
  }
}

function groupByLine(rows: readonly LineRow[]): LineWithWishes[] {
  const lines = new Map<number, LineWithWishes>();
  for (const row of rows) {
    const line = lines.get(row.LineId) ?? { row, wishes: [] };
    if (row.WishId !== null && row.WishText !== null && row.WishCategoryId !== null) {
      line.wishes.push(new Wish(row.WishId, row.WishText, row.WishCategoryId));
    }
    lines.set(row.LineId, line);
  }
  return [...lines.values()];
}

function toOrderLine({ row, wishes }: LineWithWishes): OrderLine {
  const category = new Category(row.CategoryId, row.CategoryName);
  const product = new Product(row.ProductId, row.ProductName, category, Money.fromEuros(row.ProductPrice));
  const unitPrice = Money.fromEuros(row.UnitPrice);
  return new OrderLine(row.LineNumber, product, row.Quantity, wishes, row.Note, unitPrice, row.TicketId !== null);
}
