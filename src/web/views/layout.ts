import type { Staff } from "../../domain/index.js";
import { html, type SafeHtml } from "../html.js";

export interface Page {
  title: string;
  body: SafeHtml;
  refreshSeconds?: number;
}

export function layout(page: Page, message: string | null, staff: Staff | null): SafeHtml {
  return html`<!doctype html>
<html lang="nl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  ${page.refreshSeconds === undefined ? null : html`<meta http-equiv="refresh" content="${page.refreshSeconds}">`}
  <title>${page.title} · Peking Garden</title>
  <link rel="icon" href="/favicon.ico">
  <link rel="stylesheet" href="/css/site.css">
  <script src="/js/site.js" defer></script>
</head>
<body>
${page.body}
${staff === null ? null : sessionBar(staff)}
${message === null ? null : html`<div class="melding toast" role="alert"><b>${message}</b></div>`}
</body>
</html>`;
}

export function brand(): SafeHtml {
  return html`<img class="glyph" src="/icons/logo.svg" alt=""><b>Peking Garden</b>`;
}

export function rail(): SafeHtml {
  return html`<aside class="rail">
  <div class="merk">${brand()}</div>
  <nav class="nav">
    <a href="/tables" class="actief"><span>Tafels</span></a>
  </nav>
</aside>`;
}

function sessionBar(staff: Staff): SafeHtml {
  return html`<form class="sessie" method="post" action="/logout">
  <div class="mw ik"><span class="bol ik">${staff.name.slice(0, 1)}</span><span>${staff.name}</span></div>
  <button type="submit" class="knop leeg klein">Uitloggen</button>
</form>`;
}
