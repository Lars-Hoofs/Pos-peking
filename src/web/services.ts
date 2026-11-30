import type { AuthService, BillService, OrderService, TableService, TicketService } from "../logic/index.js";

export interface Services {
  auth: AuthService;
  tables: TableService;
  orders: OrderService;
  bills: BillService;
  tickets: TicketService;
}
