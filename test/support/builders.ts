import { Category, DiningTable, Money, Order, OrderLine, Product, Wish } from "../../src/domain/index.js";

export const tableFour = new DiningTable(4, "4");
export const mainCourses = new Category(1, "Hoofdgerechten");
export const iceCream = new Category(2, "IJs");
export const babiPangang = new Product(1, "Babi Pangang", mainCourses, Money.fromEuros(16.7));
export const dameBlanche = new Product(2, "Dame blanche", iceCream, Money.fromEuros(6));
export const withoutOnion = new Wish(1, "Zonder ui", mainCourses.id);
export const extraSpicy = new Wish(2, "Extra pittig", mainCourses.id);
export const withoutCream = new Wish(3, "Zonder slagroom", iceCream.id);
export const openedAt = new Date("2026-12-01T17:00:00Z");

export function emptyOrder(): Order {
  return new Order(10, tableFour, openedAt, []);
}

export function sentLine(number: number, product: Product = babiPangang): OrderLine {
  return new OrderLine(number, product, 1, [], null, product.price, true);
}
