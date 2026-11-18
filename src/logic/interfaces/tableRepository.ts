import type { DiningTable } from "../../domain/index.js";

export interface TableRepository {
  getAll(): Promise<DiningTable[]>;
  findById(tableId: number): Promise<DiningTable | null>;
}
