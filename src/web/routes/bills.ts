import { Router } from "express";
import type { BillService, Clock, OrderService } from "../../logic/index.js";
import { setFlash } from "../flash.js";
import { id } from "../input.js";
import { render } from "../render.js";
import { billPage } from "../views/billPage.js";

export function billRoutes(orders: OrderService, bills: BillService, clock: Clock): Router {
  const router = Router();

  router.get("/:tableId", async (request, response) => {
    const order = await orders.getOrder(id(request.params.tableId, "De tafel"));
    render(request, response, billPage(order, clock.now()));
  });

  router.post("/:tableId/pay", async (request, response) => {
    const order = await bills.pay(id(request.params.tableId, "De tafel"));
    setFlash(response, `Tafel ${order.table.name} is afgerekend.`);
    response.redirect(303, "/tables");
  });

  return router;
}
