import {
  DiningTable,
  Order,
  type OrderLine,
  type Product,
  type Staff,
  type Ticket,
  type Wish,
} from "../../src/domain/index.js";
import type {
  Clock,
  CodeVerifier,
  MenuRepository,
  OpenTable,
  OrderRepository,
  StaffCredentials,
  StaffRepository,
  TableRepository,
  TicketRepository,
} from "../../src/logic/index.js";

export class FixedClock implements Clock {
  constructor(private moment: Date) {}

  now(): Date {
    return this.moment;
  }

  advance(milliseconds: number): void {
    this.moment = new Date(this.moment.getTime() + milliseconds);
  }
}

export class PlainCodeVerifier implements CodeVerifier {
  async matches(code: string, storedHash: string): Promise<boolean> {
    return code === storedHash;
  }
}

export class FakeStaffRepository implements StaffRepository {
  constructor(private readonly credentials: readonly StaffCredentials[]) {}

  async getAll(): Promise<Staff[]> {
    return this.credentials.map((entry) => entry.staff);
  }

  async findCredentials(staffId: number): Promise<StaffCredentials | null> {
    return this.credentials.find((entry) => entry.staff.id === staffId) ?? null;
  }
}

export class FakeTableRepository implements TableRepository {
  constructor(private readonly tables: readonly DiningTable[]) {}

  async getAll(): Promise<DiningTable[]> {
    return [...this.tables];
  }

  async findById(tableId: number): Promise<DiningTable | null> {
    return this.tables.find((table) => table.id === tableId) ?? null;
  }
}

export class FakeMenuRepository implements MenuRepository {
  constructor(
    private readonly products: readonly Product[],
    private readonly wishes: readonly Wish[],
  ) {}

  async getProducts(): Promise<Product[]> {
    return [...this.products];
  }

  async findProduct(productId: number): Promise<Product | null> {
    return this.products.find((product) => product.id === productId) ?? null;
  }

  async getWishesForCategory(categoryId: number): Promise<Wish[]> {
    return this.wishes.filter((wish) => wish.categoryId === categoryId);
  }
}

export interface ClosedOrder {
  orderId: number;
  closedAt: Date;
}

export class FakeOrderRepository implements OrderRepository {
  readonly addedLines: OrderLine[] = [];
  readonly removedLineNumbers: number[] = [];
  readonly closedOrders: ClosedOrder[] = [];
  private readonly openOrders = new Map<number, Order>();
  private nextOrderId = 1;

  constructor(orders: readonly Order[] = []) {
    orders.forEach((order) => this.openOrders.set(order.table.id, order));
  }

  async getOpenTables(): Promise<OpenTable[]> {
    return [...this.openOrders.values()].map((order) => ({
      tableId: order.table.id,
      openedAt: order.openedAt,
      hasPendingLines: order.pendingLines.length > 0,
    }));
  }

  async findOpenByTable(tableId: number): Promise<Order | null> {
    return this.openOrders.get(tableId) ?? null;
  }

  async open(tableId: number, openedAt: Date): Promise<void> {
    if (!this.openOrders.has(tableId)) {
      const table = new DiningTable(tableId, String(tableId));
      this.openOrders.set(tableId, new Order(this.nextOrderId++, table, openedAt, []));
    }
  }

  async addLine(_orderId: number, line: OrderLine): Promise<void> {
    this.addedLines.push(line);
  }

  async removeLine(_orderId: number, lineNumber: number): Promise<void> {
    this.removedLineNumbers.push(lineNumber);
  }

  async close(orderId: number, closedAt: Date): Promise<void> {
    this.closedOrders.push({ orderId, closedAt });
    for (const [tableId, order] of this.openOrders) {
      if (order.id === orderId) {
        this.openOrders.delete(tableId);
      }
    }
  }
}

export interface CreatedTicket {
  orderId: number;
  createdAt: Date;
}

export interface DoneTicket {
  ticketId: number;
  doneAt: Date;
}

export class FakeTicketRepository implements TicketRepository {
  readonly createdTickets: CreatedTicket[] = [];
  readonly doneTickets: DoneTicket[] = [];

  constructor(private readonly openTickets: readonly Ticket[] = []) {}

  async createForPendingLines(orderId: number, createdAt: Date): Promise<void> {
    this.createdTickets.push({ orderId, createdAt });
  }

  async getOpen(): Promise<Ticket[]> {
    return this.openTickets.filter((ticket) => !ticket.isDone);
  }

  async markDone(ticketId: number, doneAt: Date): Promise<void> {
    this.doneTickets.push({ ticketId, doneAt });
  }
}
