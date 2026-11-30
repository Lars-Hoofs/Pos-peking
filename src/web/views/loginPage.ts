import { Role, type Staff } from "../../domain/index.js";
import { html, type SafeHtml } from "../html.js";
import { brand, type Page } from "./layout.js";

const digits = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

export function loginPage(staff: readonly Staff[]): Page {
  return {
    title: "Inloggen",
    body: html`<form class="app inloggen" method="post" action="/login" data-pin-form>
  <div class="inloggen-namen">
    <div class="merk" style="padding:0">${brand()}</div>
    <div>
      <label>Wie ben je</label>
      <div class="mwkeuze">
        ${staff.map(staffChoice)}
      </div>
    </div>
    <div></div>
  </div>
  <div class="inloggen-code">
    <label for="code">Persoonlijke code</label>
    <input class="invoer groot" id="code" name="code" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="off" required placeholder="vier cijfers">
    <div class="pin">
      ${digits.map((digit) => pinButton(digit, digit))}
      <div class="leeg"></div>${pinButton("0", "0")}${pinButton("", "wis", "wis")}
    </div>
    <button type="submit" class="knop rood">Inloggen</button>
  </div>
</form>`,
  };
}

function staffChoice(member: Staff): SafeHtml {
  return html`<label class="m"><input type="radio" name="staffId" value="${member.id}" required>
          <span class="bol">${member.name.slice(0, 1)}</span>
          <span><b>${member.name}</b><i>${member.hasRole(Role.Kitchen) ? "keuken" : "bediening"}</i></span></label>`;
}

function pinButton(value: string, label: string, extraClass = ""): SafeHtml {
  return html`<button type="button" class="${extraClass}" data-pin="${value}">${label}</button>`;
}
