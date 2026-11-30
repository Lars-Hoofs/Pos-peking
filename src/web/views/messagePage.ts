import { html } from "../html.js";
import type { Page } from "./layout.js";

export function messagePage(title: string, text: string): Page {
  return {
    title,
    body: html`<div class="mid overzicht"><div class="pagkop"><div><h1>${title}</h1><p>${text}</p></div></div>
  <div style="padding:0 20px"><a class="knop leeg" href="/" style="width:auto">Terug naar het begin</a></div></div>`,
  };
}
