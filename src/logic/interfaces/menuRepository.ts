import type { Product, Wish } from "../../domain/index.js";

export interface MenuRepository {
  getProducts(): Promise<Product[]>;
  findProduct(productId: number): Promise<Product | null>;
  getWishesForCategory(categoryId: number): Promise<Wish[]>;
}
