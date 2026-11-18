import type { Staff } from "../../domain/index.js";

export interface StaffCredentials {
  staff: Staff;
  codeHash: string;
}

export interface StaffRepository {
  getAll(): Promise<Staff[]>;
  findCredentials(staffId: number): Promise<StaffCredentials | null>;
}
