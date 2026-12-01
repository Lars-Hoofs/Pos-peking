import { html } from "../html.js";
import { rail, type Page } from "./layout.js";
import { orderScreen, type OrderScreen } from "./orderScreen.js";

export function orderPage(screen: OrderScreen): Page {
  return {
    title: `Tafel ${screen.order.table.name}`,
    body: html`<div class="app">${rail()}${orderScreen(screen)}</div>`,
  };
}
