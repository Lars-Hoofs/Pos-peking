import { Router } from "express";
import type { TicketService } from "../../logic/index.js";
import { id } from "../input.js";
import { render } from "../render.js";
import { ticketsPage } from "../views/ticketsPage.js";

export function ticketRoutes(tickets: TicketService): Router {
  const router = Router();

  router.get("/", async (request, response) => {
    render(request, response, ticketsPage(await tickets.getOpenTickets()));
  });

  router.post("/:ticketId/done", async (request, response) => {
    await tickets.markDone(id(request.params.ticketId, "De bon"));
    response.redirect(303, "/tickets");
  });

  return router;
}
