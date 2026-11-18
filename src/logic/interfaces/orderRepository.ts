import type { Order, OrderLine } from "../../domain/index.js";

export interface OpenTable {
  tableId: number;
  openedAt: Date;
  hasPendingLines: boolean;
}

export interface OrderRepository {
  getOpenTables(): Promise<OpenTable[]>;
  findOpenByTable(tableId: number): Promise<Order | null>;
  open(tableId: number, openedAt: Date): Promise<void>;
  addLine(orderId: number, line: OrderLine): Promise<void>;
  removeLine(orderId: number, lineNumber: number): Promise<void>;
  close(orderId: number, closedAt: Date): Promise<void>;
}
