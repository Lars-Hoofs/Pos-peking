import type { DiningTable } from "./diningTable.js";
import { RuleError } from "./errors.js";
import type { OrderLine } from "./orderLine.js";

export class Ticket {
  #doneAt: Date | null;

  constructor(
    readonly id: number,
    readonly table: DiningTable,
    readonly createdAt: Date,
    readonly lines: readonly OrderLine[],
    doneAt: Date | null,
  ) {
    this.#doneAt = doneAt;
  }

  get doneAt(): Date | null {
    return this.#doneAt;
  }

  get isDone(): boolean {
    return this.#doneAt !== null;
  }

  markDone(now: Date): void {
    if (this.isDone) {
      throw new RuleError("Deze bon is al klaar gemeld.");
    }
    this.#doneAt = now;
  }
}
