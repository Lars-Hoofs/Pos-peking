import { Category, Money, Product, Wish } from "../domain/index.js";
import type { MenuRepository } from "../logic/index.js";
import type { SqlRunner } from "./database.js";

interface ProductRow {
  Id: number;
  Name: string;
  Price: number;
  CategoryId: number;
  CategoryName: string;
}

interface WishRow {
  Id: number;
  Text: string;
  CategoryId: number;
}

const selectProducts = `
  SELECT p.Id, p.Name, p.Price, c.Id AS CategoryId, c.Name AS CategoryName
  FROM Product p
  JOIN Category c ON c.Id = p.CategoryId`;

export class SqlMenuRepository implements MenuRepository {
  constructor(private readonly database: SqlRunner) {}

  async getProducts(): Promise<Product[]> {
    const rows = await this.database.query<ProductRow>(`${selectProducts} ORDER BY c.SortOrder, p.Id`);
    return rows.map(toProduct);
  }

  async findProduct(productId: number): Promise<Product | null> {
    const [row] = await this.database.query<ProductRow>(`${selectProducts} WHERE p.Id = @ProductId`, {
      ProductId: productId,
    });
    return row === undefined ? null : toProduct(row);
  }

  async getWishesForCategory(categoryId: number): Promise<Wish[]> {
    const rows = await this.database.query<WishRow>(
      "SELECT Id, Text, CategoryId FROM Wish WHERE CategoryId = @CategoryId ORDER BY Id",
      { CategoryId: categoryId },
    );
    return rows.map((row) => new Wish(row.Id, row.Text, row.CategoryId));
  }
}

function toProduct(row: ProductRow): Product {
  return new Product(row.Id, row.Name, new Category(row.CategoryId, row.CategoryName), Money.fromEuros(row.Price));
}
