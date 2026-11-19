import { RuleError, type Staff } from "../../domain/index.js";
import type { CodeVerifier } from "../interfaces/codeVerifier.js";
import type { StaffRepository } from "../interfaces/staffRepository.js";

export class AuthService {
  constructor(
    private readonly staff: StaffRepository,
    private readonly verifier: CodeVerifier,
  ) {}

  getStaff(): Promise<Staff[]> {
    return this.staff.getAll();
  }

  async logIn(staffId: number, code: string): Promise<Staff> {
    const credentials = await this.staff.findCredentials(staffId);
    if (credentials === null || !(await this.verifier.matches(code, credentials.codeHash))) {
      throw new RuleError("Deze naam en code horen niet bij elkaar.");
    }
    return credentials.staff;
  }
}
