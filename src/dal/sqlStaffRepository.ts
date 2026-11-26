import { Staff, type Role } from "../domain/index.js";
import type { StaffCredentials, StaffRepository } from "../logic/index.js";
import type { SqlRunner } from "./database.js";

interface StaffRow {
  Id: number;
  Name: string;
  Role: Role;
}

interface CredentialsRow extends StaffRow {
  CodeHash: string;
}

export class SqlStaffRepository implements StaffRepository {
  constructor(private readonly database: SqlRunner) {}

  async getAll(): Promise<Staff[]> {
    const rows = await this.database.query<StaffRow>("SELECT Id, Name, Role FROM Staff ORDER BY Name");
    return rows.map(toStaff);
  }

  async findCredentials(staffId: number): Promise<StaffCredentials | null> {
    const [row] = await this.database.query<CredentialsRow>(
      "SELECT Id, Name, Role, CodeHash FROM Staff WHERE Id = @StaffId",
      { StaffId: staffId },
    );
    return row === undefined ? null : { staff: toStaff(row), codeHash: row.CodeHash };
  }
}

function toStaff(row: StaffRow): Staff {
  return new Staff(row.Id, row.Name, row.Role);
}
