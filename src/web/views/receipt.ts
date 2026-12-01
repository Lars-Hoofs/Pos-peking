import type { Order } from "../../domain/index.js";
import { amount, euro } from "../format.js";

const receiptWidth = 34;

export const receiptRule = "-".repeat(receiptWidth);

export function receiptLines(order: Order): string {
  const rows = order.lines.flatMap((line) => row(`${line.quantity} x ${line.product.name}`, amount(line.total)));
  return rows.map((text) => `${text}\n`).join("");
}

export function receiptTotal(order: Order): string {
  return row("TOTAAL", euro(order.total)).join("\n");
}

function row(label: string, value: string): string[] {
  const room = receiptWidth - value.length - 1;
  if (label.length > room) {
    return [label, `${"".padEnd(room)} ${value}`];
  }
  return [`${label.padEnd(room)} ${value}`];
}
