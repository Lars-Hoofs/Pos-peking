import { DiningTable } from "../domain/index.js";
import type { TableRepository } from "../logic/index.js";
import type { SqlRunner } from "./database.js";

interface TableRow {
  Id: number;
  Name: string;
}

export class SqlTableRepository implements TableRepository {
  constructor(private readonly database: SqlRunner) {}

  async getAll(): Promise<DiningTable[]> {
    const rows = await this.database.query<TableRow>("SELECT Id, Name FROM DiningTable ORDER BY Id");
    return rows.map(toTable);
  }

  async findById(tableId: number): Promise<DiningTable | null> {
    const [row] = await this.database.query<TableRow>("SELECT Id, Name FROM DiningTable WHERE Id = @TableId", {
      TableId: tableId,
    });
    return row === undefined ? null : toTable(row);
  }
}

function toTable(row: TableRow): DiningTable {
  return new DiningTable(row.Id, row.Name);
}
