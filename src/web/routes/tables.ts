import { Router } from "express";
import type { TableService } from "../../logic/index.js";
import { formFields, id } from "../input.js";
import { render } from "../render.js";
import { tablesPage } from "../views/tablesPage.js";

export function tableRoutes(tables: TableService): Router {
  const router = Router();

  router.get("/", async (request, response) => {
    render(request, response, tablesPage(await tables.getOverview()));
  });

  router.post("/open", async (request, response) => {
    const tableId = id(formFields(request.body)["tableId"], "De tafel");
    await tables.open(tableId);
    response.redirect(303, `/orders/${tableId}`);
  });

  return router;
}
