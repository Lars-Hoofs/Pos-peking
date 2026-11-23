import { NotFoundError, type Order } from "../../domain/index.js";
import type { Clock } from "../interfaces/clock.js";
import type { OrderRepository } from "../interfaces/orderRepository.js";

export class BillService {
  constructor(
    private readonly orders: OrderRepository,
    private readonly clock: Clock,
  ) {}

  async pay(tableId: number): Promise<Order> {
    const order = await this.orders.findOpenByTable(tableId);
    if (order === null) {
      throw new NotFoundError("Deze tafel is niet geopend.");
    }
    order.pay();
    await this.orders.close(order.id, this.clock.now());
    return order;
  }
}
