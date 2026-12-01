import { OrderLine, type Product, type Wish } from "../../domain/index.js";
import { euro } from "../format.js";
import { html } from "../html.js";
import { rail, type Page } from "./layout.js";
import { orderScreen, type OrderScreen } from "./orderScreen.js";

export function dishPage(screen: OrderScreen, dish: Product, wishes: readonly Wish[]): Page {
  const tableId = screen.order.table.id;
  return {
    title: dish.name,
    body: html`<div class="app">${rail()}${orderScreen(screen)}</div>
<div class="sluier"><form class="dlg" method="post" action="/orders/${tableId}/lines" data-line-form data-price="${dish.price.toEuros()}">
  <input type="hidden" name="productId" value="${dish.id}">
  <h2>${dish.name}</h2>
  <p class="sub">${dish.category.name} · ${euro(dish.price)}</p>
  <div class="veld"><label>Wens voor de keuken</label>
    <div class="chips">
      ${wishes.map((wish) => html`<label class="chip"><input type="checkbox" name="wishIds" value="${wish.id}">${wish.text}</label>`)}
    </div></div>
  <div class="veld"><label for="note">Eigen tekst voor de keuken</label>
    <input class="invoer" id="note" name="note" maxlength="${OrderLine.maxNoteLength}" autocomplete="off" placeholder="bijvoorbeeld: saus apart, mevrouw heeft notenallergie"></div>
  <div class="veld" style="display:flex;align-items:center;justify-content:space-between">
    <div><label style="margin-bottom:4px">Aantal</label><span class="stap" data-stepper><button type="button" data-delta="-1"><img src="/icons/min.svg" alt="min"></button><input class="aantal" name="quantity" value="1" inputmode="numeric" autocomplete="off"><button type="button" class="plus" data-delta="1"><img src="/icons/plus.svg" alt="plus"></button></span></div>
    <div style="text-align:right"><label style="margin-bottom:4px">Regeltotaal</label>
      <span style="font-family:var(--med);font-size:22px;letter-spacing:-.4px" data-line-total>${euro(dish.price)}</span></div></div>
  <div class="acties"><a class="knop leeg" href="/orders/${tableId}?category=${dish.category.id}">Annuleren</a><button type="submit" class="knop rood">Toevoegen aan de tafel</button></div>
</form></div>`,
  };
}
