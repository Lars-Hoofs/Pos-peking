import type { Category } from "./category.js";
import type { Money } from "./money.js";

export class Product {
  constructor(
    readonly id: number,
    readonly name: string,
    readonly category: Category,
    readonly price: Money,
  ) {}
}
