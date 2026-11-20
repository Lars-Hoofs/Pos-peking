import { NotFoundError, type Order, type OrderLine, type Product, type Wish } from "../../domain/index.js";
import type { Clock } from "../interfaces/clock.js";
import type { MenuRepository } from "../interfaces/menuRepository.js";
import type { OrderRepository } from "../interfaces/orderRepository.js";
import type { TicketRepository } from "../interfaces/ticketRepository.js";

export interface NewLine {
  tableId: number;
  productId: number;
  quantity: number;
  wishIds: readonly number[];
  note: string;
}

export class OrderService {
  constructor(
    private readonly orders: OrderRepository,
    private readonly menu: MenuRepository,
    private readonly tickets: TicketRepository,
    private readonly clock: Clock,
  ) {}

  async getOrder(tableId: number): Promise<Order> {
    const order = await this.orders.findOpenByTable(tableId);
    if (order === null) {
      throw new NotFoundError("Deze tafel is niet geopend.");
    }
    return order;
  }

  getProducts(): Promise<Product[]> {
    return this.menu.getProducts();
  }

  async getProduct(productId: number): Promise<Product> {
    const product = await this.menu.findProduct(productId);
    if (product === null) {
      throw new NotFoundError("Dit gerecht staat niet op de kaart.");
    }
    return product;
  }

  getWishesFor(product: Product): Promise<Wish[]> {
    return this.menu.getWishesForCategory(product.category.id);
  }

  async addLine(newLine: NewLine): Promise<OrderLine> {
    const [order, product] = await Promise.all([this.getOrder(newLine.tableId), this.getProduct(newLine.productId)]);
    const wishes = await this.findWishes(product, newLine.wishIds);
    const line = order.addLine(product, newLine.quantity, wishes, newLine.note);
    await this.orders.addLine(order.id, line);
    return line;
  }

  async removeLine(tableId: number, lineNumber: number): Promise<void> {
    const order = await this.getOrder(tableId);
    order.removeLine(lineNumber);
    await this.orders.removeLine(order.id, lineNumber);
  }

  async sendToKitchen(tableId: number): Promise<Order> {
    const order = await this.getOrder(tableId);
    order.sendPendingLines();
    await this.tickets.createForPendingLines(order.id, this.clock.now());
    return order;
  }

  private async findWishes(product: Product, wishIds: readonly number[]): Promise<Wish[]> {
    const uniqueIds = [...new Set(wishIds)];
    const wishes = (await this.getWishesFor(product)).filter((wish) => uniqueIds.includes(wish.id));
    if (wishes.length !== uniqueIds.length) {
      throw new NotFoundError("Een van de gekozen wensen bestaat niet bij dit gerecht.");
    }
    return wishes;
  }
}
