import { RuleError } from "./errors.js";
import type { Money } from "./money.js";
import type { Product } from "./product.js";
import type { Wish } from "./wish.js";

export class OrderLine {
  static readonly maxQuantity = 99;
  static readonly maxNoteLength = 100;

  readonly note: string | null;
  #isSent: boolean;

  constructor(
    readonly number: number,
    readonly product: Product,
    readonly quantity: number,
    readonly wishes: readonly Wish[],
    note: string | null,
    readonly unitPrice: Money,
    isSent: boolean,
  ) {
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > OrderLine.maxQuantity) {
      throw new RuleError(`Het aantal moet tussen 1 en ${OrderLine.maxQuantity} liggen.`);
    }
    const misplacedWish = wishes.find((wish) => !wish.appliesTo(product));
    if (misplacedWish !== undefined) {
      throw new RuleError(`De wens "${misplacedWish.text}" hoort niet bij ${product.name}.`);
    }
    this.note = cleanNote(note);
    this.#isSent = isSent;
  }

  get isSent(): boolean {
    return this.#isSent;
  }

  get total(): Money {
    return this.unitPrice.times(this.quantity);
  }

  markSent(): void {
    this.#isSent = true;
  }
}

function cleanNote(note: string | null): string | null {
  const text = note?.trim() ?? "";
  if (text.length > OrderLine.maxNoteLength) {
    throw new RuleError(`De eigen tekst mag hoogstens ${OrderLine.maxNoteLength} tekens lang zijn.`);
  }
  return text === "" ? null : text;
}
