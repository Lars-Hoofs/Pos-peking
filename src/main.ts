import path from "node:path";
import { fileURLToPath } from "node:url";
import { readConfig } from "./config.js";
import {
  Database,
  SqlMenuRepository,
  SqlOrderRepository,
  SqlStaffRepository,
  SqlTableRepository,
  SqlTicketRepository,
} from "./dal/index.js";
import {
  AuthService,
  BillService,
  OrderService,
  ScryptCodeHasher,
  TableService,
  TicketService,
  type Clock,
} from "./logic/index.js";
import { createApp } from "./web/app.js";
import { SessionStore } from "./web/sessionStore.js";

const config = readConfig(process.env);
const database = new Database(config.database);
const clock: Clock = { now: () => new Date() };

const staff = new SqlStaffRepository(database);
const tables = new SqlTableRepository(database);
const menu = new SqlMenuRepository(database);
const orders = new SqlOrderRepository(database);
const tickets = new SqlTicketRepository(database);

const app = createApp({
  services: {
    auth: new AuthService(staff, new ScryptCodeHasher()),
    tables: new TableService(tables, orders, clock),
    orders: new OrderService(orders, menu, tickets, clock),
    bills: new BillService(orders, clock),
    tickets: new TicketService(tickets, clock),
  },
  sessions: new SessionStore(clock),
  clock,
  publicFolder: path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "public"),
  log: (message, error) => console.error(message, error),
});

await database.connect();
const server = app.listen(config.port, () => {
  console.log(`Peking Garden runs on http://localhost:${config.port}`);
});

const shutDown = (): void => {
  server.close(() => {
    database.close().then(
      () => process.exit(0),
      (error: unknown) => {
        console.error("Closing the database connection failed", error);
        process.exit(1);
      },
    );
  });
};
process.on("SIGINT", shutDown);
process.on("SIGTERM", shutDown);
