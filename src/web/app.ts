import express, { type Express } from "express";
import path from "node:path";
import { Role } from "../domain/index.js";
import type { Clock } from "../logic/index.js";
import { currentStaff, homePath, requireLogin, requireRole } from "./auth.js";
import { errorHandler, type ErrorLog } from "./errorHandler.js";
import { render } from "./render.js";
import { billRoutes } from "./routes/bills.js";
import { orderRoutes } from "./routes/orders.js";
import { sessionRoutes } from "./routes/session.js";
import { tableRoutes } from "./routes/tables.js";
import { ticketRoutes } from "./routes/tickets.js";
import type { Services } from "./services.js";
import type { SessionStore } from "./sessionStore.js";
import { messagePage } from "./views/messagePage.js";

export interface AppOptions {
  services: Services;
  sessions: SessionStore;
  clock: Clock;
  publicFolder: string;
  log: ErrorLog;
}

export function createApp({ services, sessions, clock, publicFolder, log }: AppOptions): Express {
  const app = express();
  app.disable("x-powered-by");

  app.use(express.static(path.resolve(publicFolder), { index: false }));
  app.use(express.urlencoded({ extended: false, limit: "10kb" }));

  app.use(sessionRoutes(services.auth, sessions));
  app.use(requireLogin(sessions));

  app.get("/", (_request, response) => {
    response.redirect(303, homePath(currentStaff(response)));
  });
  app.use("/tables", requireRole(Role.Waiter), tableRoutes(services.tables));
  app.use("/orders", requireRole(Role.Waiter), orderRoutes(services.orders));
  app.use("/bills", requireRole(Role.Waiter), billRoutes(services.orders, services.bills, clock));
  app.use("/tickets", requireRole(Role.Kitchen), ticketRoutes(services.tickets));

  app.use((request, response) => {
    render(request, response, messagePage("Niet gevonden", "Deze pagina bestaat niet."), 404);
  });
  app.use(errorHandler(log));

  return app;
}
