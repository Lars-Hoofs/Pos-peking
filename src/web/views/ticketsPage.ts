import type { OrderLine, Ticket } from "../../domain/index.js";
import { time } from "../format.js";
import { html, type SafeHtml } from "../html.js";
import type { Page } from "./layout.js";

const refreshSeconds = 4;

export function ticketsPage(tickets: readonly Ticket[]): Page {
  return {
    title: "Bonnen keuken",
    refreshSeconds,
    body: html`<div class="app vol">
  <main class="mid">
    <div class="pagkop">
      <div><h1>Bonnen keuken</h1><p>${tickets.length} open</p></div>
    </div>
    ${tickets.length === 0 ? html`<div class="pagkop"><p>Er zijn geen open bonnen.</p></div>` : null}
    <div class="kds">
      ${tickets.map(ticketCard)}
    </div>
  </main>
</div>`,
  };
}

function ticketCard(ticket: Ticket): SafeHtml {
  return html`<div class="bon">
        <div class="bonkop"><b>Tafel ${ticket.table.name}</b><i>${time(ticket.createdAt)}</i></div>
        <ul>
          ${ticket.lines.map(ticketLine)}
        </ul>
        <div class="bonvoet"><form method="post" action="/tickets/${ticket.id}/done"><button type="submit" class="knop">Klaar</button></form></div>
      </div>`;
}

function ticketLine(line: OrderLine): SafeHtml {
  return html`<li><span class="a">${line.quantity}</span><div>${line.product.name}
            ${line.wishes.map((wish) => html`<em>${wish.text}</em>`)}
            ${line.note === null ? null : html`<em>${line.note}</em>`}
          </div></li>`;
}
