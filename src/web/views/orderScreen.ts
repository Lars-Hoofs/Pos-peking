import type { Category, Order, OrderLine, Product } from "../../domain/index.js";
import { euro, time } from "../format.js";
import { html, type SafeHtml } from "../html.js";

interface MenuSection {
  category: Category;
  products: Product[];
}

export interface OrderScreen {
  order: Order;
  products: readonly Product[];
  activeCategoryId: number | null;
}

export function orderScreen({ order, products, activeCategoryId }: OrderScreen): SafeHtml {
  const sections = menuSections(products);
  const active = sections.find((section) => section.category.id === activeCategoryId) ?? sections[0];
  const activeId = active?.category.id ?? null;
  return html`<main class="mid" data-order-screen data-active-category="${activeId}">
  <div class="topbalk">
    <div class="zoek"><img class="zoekicoon" src="/icons/zoek.svg" alt=""><input type="search" data-product-search placeholder="Zoeken"><span class="hint">naam van het gerecht</span></div>
  </div>
  <div class="strook"><div class="kop"><span>Categorieën</span></div>
    <div class="cats">
      ${sections.map(categoryButton)}
    </div>
  </div>
  <div class="strook producten">
    <div class="kop"><span data-category-title></span><span>tik om toe te voegen</span></div>
    <div class="scroll">
      ${sections.map((section) => productPane(order, section, section.category.id === activeId))}
    </div>
  </div>
</main>
${orderPanel(order)}`;
}

function menuSections(products: readonly Product[]): MenuSection[] {
  const sections = new Map<number, MenuSection>();
  for (const product of products) {
    const section = sections.get(product.category.id) ?? { category: product.category, products: [] };
    section.products.push(product);
    sections.set(product.category.id, section);
  }
  return [...sections.values()];
}

function categoryButton({ category, products }: MenuSection): SafeHtml {
  return html`<button type="button" class="cat" data-category="${category.id}" data-title="${category.name}"><b>${category.name}</b><span>${products.length} producten</span></button>`;
}

function productPane(order: Order, section: MenuSection, isActive: boolean): SafeHtml {
  return html`<div class="prods" data-category-pane="${section.category.id}" ${isActive ? null : html`hidden`}>
        ${section.products.map((product) => productTile(order, product))}
      </div>`;
}

function productTile(order: Order, product: Product): SafeHtml {
  return html`<a class="prod" data-row href="/orders/${order.table.id}/products/${product.id}">
          <span class="naam">${product.name}</span>
          <span class="voet"><span class="prijs">${euro(product.price)}</span></span>
        </a>`;
}

function orderPanel(order: Order): SafeHtml {
  const tableId = order.table.id;
  return html`<aside class="paneel">
  <div class="tafelkop"><div><h1>Tafel ${order.table.name}</h1><p>open sinds ${time(order.openedAt)} · ${order.lines.length} regels</p></div></div>
  <div class="regels">
    ${order.lines.map((line) => panelLine(order, line))}
  </div>
  <div class="totalen">
    <div class="tot-lijn"></div>
    <div class="tot-groot"><span>Totaal</span><b>${euro(order.total)}</b></div>
    ${order.pendingLines.length > 0
      ? html`<form method="post" action="/orders/${tableId}/send"><button type="submit" class="knop rood" style="margin-top:14px">Versturen</button></form>`
      : null}
    <div class="acties" style="margin-top:8px">
      <a class="knop leeg" href="/bills/${tableId}">Rekening</a>
      <a class="knop leeg" href="/tables">Tafels</a>
    </div>
  </div>
</aside>`;
}

function panelLine(order: Order, line: OrderLine): SafeHtml {
  return html`<div class="regel ${line.isSent ? "naarkeuken" : ""}">
      <span class="n">${line.quantity}</span>
      <div class="tekst">
        <b>${line.product.name}</b>
        ${line.wishes.map((wish) => html`<i class="wens">${wish.text}</i>`)}
        ${line.note === null ? null : html`<i class="wens">${line.note}</i>`}
        ${line.isSent ? null : html`<i class="nieuw">nieuw</i>${removeButton(order, line)}`}
      </div>
      <span class="bedrag">${euro(line.total)}</span>
    </div>`;
}

function removeButton(order: Order, line: OrderLine): SafeHtml {
  return html`<span class="regelknoppen"><form method="post" action="/orders/${order.table.id}/lines/${line.number}/remove"><button type="submit" aria-label="${line.product.name} weghalen">×</button></form></span>`;
}
