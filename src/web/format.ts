import type { Money } from "../domain/index.js";

const amountFormat = new Intl.NumberFormat("nl-NL", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  useGrouping: false,
});
const timeFormat = new Intl.DateTimeFormat("nl-NL", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Amsterdam",
});

export function amount(money: Money): string {
  return amountFormat.format(money.toEuros());
}

export function euro(money: Money): string {
  return `€ ${amount(money)}`;
}

export function time(moment: Date): string {
  return timeFormat.format(moment);
}
