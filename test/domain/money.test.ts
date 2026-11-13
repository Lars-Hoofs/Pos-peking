import assert from "node:assert/strict";
import { test } from "node:test";
import { Money } from "../../src/domain/index.js";

test("adding amounts in cents gives an exact sum", () => {
  const sum = Money.fromEuros(0.1).plus(Money.fromEuros(0.2));

  assert.equal(sum.cents, 30);
});

test("an amount in euros is rounded to whole cents", () => {
  assert.equal(Money.fromEuros(16.7).cents, 1670);
});

test("multiplying by a quantity multiplies the cents", () => {
  assert.equal(Money.fromEuros(2.9).times(3).cents, 870);
});

test("multiplying by a fraction is refused", () => {
  assert.throws(() => Money.fromEuros(1).times(1.5), RangeError);
});
