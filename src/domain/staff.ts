import type { Role } from "./role.js";

export class Staff {
  constructor(
    readonly id: number,
    readonly name: string,
    readonly role: Role,
  ) {}

  hasRole(role: Role): boolean {
    return this.role === role;
  }
}
