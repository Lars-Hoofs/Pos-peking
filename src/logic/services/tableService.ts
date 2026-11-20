import { NotFoundError, type DiningTable } from "../../domain/index.js";
import type { Clock } from "../interfaces/clock.js";
import type { OrderRepository } from "../interfaces/orderRepository.js";
import type { TableRepository } from "../interfaces/tableRepository.js";

export interface TableStatus {
  table: DiningTable;
  openedAt: Date | null;
  hasPendingLines: boolean;
}

export class TableService {
  constructor(
    private readonly tables: TableRepository,
    private readonly orders: OrderRepository,
    private readonly clock: Clock,
  ) {}

  async getOverview(): Promise<TableStatus[]> {
    const [tables, openTables] = await Promise.all([this.tables.getAll(), this.orders.getOpenTables()]);
    return tables.map((table) => {
      const openTable = openTables.find((candidate) => candidate.tableId === table.id);
      return {
        table,
        openedAt: openTable?.openedAt ?? null,
        hasPendingLines: openTable?.hasPendingLines ?? false,
      };
    });
  }

  async open(tableId: number): Promise<void> {
    const table = await this.tables.findById(tableId);
    if (table === null) {
      throw new NotFoundError("Deze tafel bestaat niet.");
    }
    await this.orders.open(table.id, this.clock.now());
  }
}
