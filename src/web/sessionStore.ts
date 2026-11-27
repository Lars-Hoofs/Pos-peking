import { randomBytes } from "node:crypto";
import type { Staff } from "../domain/index.js";
import type { Clock } from "../logic/index.js";

interface Session {
  staff: Staff;
  expiresAt: number;
}

export class SessionStore {
  static readonly lifetimeMs = 12 * 60 * 60 * 1000;

  private readonly sessions = new Map<string, Session>();

  constructor(private readonly clock: Clock) {}

  start(staff: Staff): string {
    const token = randomBytes(32).toString("hex");
    this.sessions.set(token, { staff, expiresAt: this.clock.now().getTime() + SessionStore.lifetimeMs });
    return token;
  }

  find(token: string): Staff | null {
    const session = this.sessions.get(token);
    if (session === undefined) {
      return null;
    }
    if (session.expiresAt <= this.clock.now().getTime()) {
      this.sessions.delete(token);
      return null;
    }
    return session.staff;
  }

  end(token: string): void {
    this.sessions.delete(token);
  }
}
