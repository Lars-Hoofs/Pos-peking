import type { Product } from "./product.js";

export class Wish {
  constructor(
    readonly id: number,
    readonly text: string,
    readonly categoryId: number,
  ) {}

  appliesTo(product: Product): boolean {
    return this.categoryId === product.category.id;
  }
}
