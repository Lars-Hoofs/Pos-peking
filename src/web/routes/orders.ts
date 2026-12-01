import { Router } from "express";
import type { OrderService } from "../../logic/index.js";
import { setFlash } from "../flash.js";
import { formFields, id, idList, optionalId, optionalText, quantity } from "../input.js";
import { render } from "../render.js";
import { dishPage } from "../views/dishPage.js";
import { orderPage } from "../views/orderPage.js";
import type { OrderScreen } from "../views/orderScreen.js";

export function orderRoutes(orders: OrderService): Router {
  const router = Router();

  const screen = async (tableId: number, activeCategoryId: number | null): Promise<OrderScreen> => {
    const [order, products] = await Promise.all([orders.getOrder(tableId), orders.getProducts()]);
    return { order, products, activeCategoryId };
  };

  router.get("/:tableId", async (request, response) => {
    const tableId = id(request.params.tableId, "De tafel");
    const categoryId = optionalId(request.query["category"], "De categorie");
    render(request, response, orderPage(await screen(tableId, categoryId)));
  });

  router.get("/:tableId/products/:productId", async (request, response) => {
    const tableId = id(request.params.tableId, "De tafel");
    const product = await orders.getProduct(id(request.params.productId, "Het gerecht"));
    const [orderScreen, wishes] = await Promise.all([screen(tableId, product.category.id), orders.getWishesFor(product)]);
    render(request, response, dishPage(orderScreen, product, wishes));
  });

  router.post("/:tableId/lines", async (request, response) => {
    const tableId = id(request.params.tableId, "De tafel");
    const fields = formFields(request.body);
    const line = await orders.addLine({
      tableId,
      productId: id(fields["productId"], "Het gerecht"),
      quantity: quantity(fields["quantity"]),
      wishIds: idList(fields["wishIds"], "De wens"),
      note: optionalText(fields["note"], "De eigen tekst"),
    });
    response.redirect(303, `/orders/${tableId}?category=${line.product.category.id}`);
  });

  router.post("/:tableId/lines/:lineNumber/remove", async (request, response) => {
    const tableId = id(request.params.tableId, "De tafel");
    await orders.removeLine(tableId, id(request.params.lineNumber, "De regel"));
    response.redirect(303, `/orders/${tableId}`);
  });

  router.post("/:tableId/send", async (request, response) => {
    const tableId = id(request.params.tableId, "De tafel");
    const order = await orders.sendToKitchen(tableId);
    setFlash(response, `De bestelling van tafel ${order.table.name} is naar de keuken gestuurd.`);
    response.redirect(303, "/tables");
  });

  return router;
}
