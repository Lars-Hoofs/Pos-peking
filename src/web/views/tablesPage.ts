import type { TableStatus } from "../../logic/index.js";
import { time } from "../format.js";
import { html, type SafeHtml } from "../html.js";
import { rail, type Page } from "./layout.js";

export function tablesPage(statuses: readonly TableStatus[]): Page {
  const openCount = statuses.filter((status) => status.openedAt !== null).length;
  return {
    title: "Tafels",
    body: html`<div class="app geen-paneel">
${rail()}
  <main class="mid">
    <div class="pagkop">
      <div><h1>Tafels</h1><p>${openCount} van de ${statuses.length} open</p></div>
    </div>
    <div style="padding:0 20px 14px;flex:1;min-height:0;display:flex;flex-direction:column">
      <div class="zone" style="flex:1;min-height:0">
        <div class="zkop"><span>Restaurant</span><span>tik op een tafel om te bestellen</span></div>
        <form class="grid-t" method="post" action="/tables/open">
          ${statuses.map(tableButton)}
        </form>
      </div>
    </div>
    <div class="tafelbalk">
      <div class="tb"><span class="info"><i>rode rand: er zijn regels die nog niet verstuurd zijn</i></span></div>
    </div>
  </main>
</div>`,
  };
}

function tableButton(status: TableStatus): SafeHtml {
  const classes = ["tafel", status.openedAt === null ? "vrij" : "bezet", status.hasPendingLines ? "mijn" : ""];
  return html`<button type="submit" name="tableId" value="${status.table.id}" class="${classes.join(" ")}">
            <b>Tafel ${status.table.name}</b>
            <span class="st">${status.openedAt === null ? "vrij" : `open sinds ${time(status.openedAt)}`}</span>
          </button>`;
}
