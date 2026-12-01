import type { Order } from "../../domain/index.js";
import { euro, time } from "../format.js";
import { html } from "../html.js";
import { rail, type Page } from "./layout.js";
import { receiptLines, receiptRule, receiptTotal } from "./receipt.js";

export function billPage(order: Order, now: Date): Page {
  const tableId = order.table.id;
  return {
    title: "Rekening",
    body: html`<div class="app">
${rail()}
  <main class="mid">
    <div class="pagkop"><div><h1>Rekening</h1><p>Tafel ${order.table.name}</p></div></div>
    <div class="bonnen">
<div class="papier">       PEKING GARDEN
         Stramproy
<b>TAFEL ${order.table.name}</b>  ${time(now)}
${receiptRule}
${receiptLines(order)}${receiptRule}
<b>${receiptTotal(order)}</b>
${receiptRule}
      Bedankt en tot ziens</div>
    </div>
  </main>
  <aside class="paneel">
    <div class="tafelkop"><div><h1>Tafel ${order.table.name}</h1><p>open sinds ${time(order.openedAt)}</p></div></div>
    <div class="melding info" style="margin-top:0">
      <b>Nog iets bijbestellen?</b>
      <span>Kan gewoon. Voeg het toe op de tafel en open de rekening opnieuw.</span></div>
    <div class="totalen">
      <div class="tot-lijn"></div>
      <div class="tot-groot"><span>Totaal</span><b>${euro(order.total)}</b></div>
      <button type="button" class="knop" style="margin-top:14px" data-print>Rekening printen</button>
      <form method="post" action="/bills/${tableId}/pay"><button type="submit" class="knop rood" style="margin-top:8px">Afrekenen: gast heeft betaald</button></form>
      <a class="knop leeg" href="/orders/${tableId}" style="margin-top:8px">Terug naar de tafel</a>
    </div>
  </aside>
</div>`,
  };
}
