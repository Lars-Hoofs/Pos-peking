import type { DiningTable } from "./diningTable.js";
import { NotFoundError, RuleError } from "./errors.js";
import { Money } from "./money.js";
import { OrderLine } from "./orderLine.js";
import type { Product } from "./product.js";
import type { Wish } from "./wish.js";

export class Order {
  readonly #lines: OrderLine[];
  #isPaid = false;

  constructor(
    readonly id: number,
    readonly table: DiningTable,
    readonly openedAt: Date,
    lines: readonly OrderLine[],
  ) {
    this.#lines = [...lines];
  }

  get lines(): readonly OrderLine[] {
    return this.#lines;
  }

  get pendingLines(): readonly OrderLine[] {
    return this.#lines.filter((line) => !line.isSent);
  }

  get total(): Money {
    return this.#lines.reduce((sum, line) => sum.plus(line.total), Money.zero);
  }

  get isPaid(): boolean {
    return this.#isPaid;
  }

  addLine(product: Product, quantity: number, wishes: readonly Wish[], note: string | null): OrderLine {
    this.#requireUnpaid();
    const line = new OrderLine(this.#nextLineNumber(), product, quantity, wishes, note, product.price, false);
    this.#lines.push(line);
    return line;
  }

  removeLine(lineNumber: number): void {
    this.#requireUnpaid();
    const index = this.#lines.findIndex((line) => line.number === lineNumber);
    const line = this.#lines[index];
    if (line === undefined) {
      throw new NotFoundError("Deze regel staat niet op de bestelling.");
    }
    if (line.isSent) {
      throw new RuleError("Een regel die naar de keuken is gestuurd kan niet meer worden verwijderd.");
    }
    this.#lines.splice(index, 1);
  }

  sendPendingLines(): readonly OrderLine[] {
    this.#requireUnpaid();
    const pending = this.pendingLines;
    if (pending.length === 0) {
      throw new RuleError("Er staat niets nieuws om naar de keuken te sturen.");
    }
    pending.forEach((line) => line.markSent());
    return pending;
  }

  pay(): void {
    this.#requireUnpaid();
    if (this.pendingLines.length > 0) {
      throw new RuleError("Verstuur of verwijder eerst de regels die nog niet naar de keuken zijn gestuurd.");
    }
    this.#isPaid = true;
  }

  #requireUnpaid(): void {
    if (this.#isPaid) {
      throw new RuleError("Deze bestelling is al afgerekend.");
    }
  }

  #nextLineNumber(): number {
    return this.#lines.reduce((highest, line) => Math.max(highest, line.number), 0) + 1;
  }
}
