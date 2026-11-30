import type { Request, Response } from "express";
import { findStaff } from "./auth.js";
import { takeFlash } from "./flash.js";
import { layout, type Page } from "./views/layout.js";

export function render(request: Request, response: Response, page: Page, status = 200): void {
  const message = takeFlash(request, response);
  response.status(status).type("html").send(layout(page, message, findStaff(response)).value);
}
