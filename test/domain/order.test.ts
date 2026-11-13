import assert from "node:assert/strict";
import { test } from "node:test";
import { NotFoundError, Order, RuleError } from "../../src/domain/index.js";
import {
  babiPangang,
  dameBlanche,
  emptyOrder,
  openedAt,
  sentLine,
  tableFour,
  withoutCream,
  withoutOnion,
} from "../support/builders.js";

test("a new line gets the next line number and the price of the product", () => {
  const order = emptyOrder();

  order.addLine(babiPangang, 1, [], null);
  const second = order.addLine(dameBlanche, 2, [], null);

  assert.equal(second.number, 2);
  assert.equal(second.unitPrice.cents, 600);
  assert.equal(second.isSent, false);
});

test("a new line keeps its wishes", () => {
  const line = emptyOrder().addLine(babiPangang, 1, [withoutOnion], null);

  assert.deepEqual(line.wishes, [withoutOnion]);
});

test("a wish of another category is refused", () => {
  const order = emptyOrder();

  assert.throws(() => order.addLine(babiPangang, 1, [withoutCream], null), RuleError);
  assert.equal(order.lines.length, 0);
});

test("a note is kept without the spaces around it", () => {
  const line = emptyOrder().addLine(babiPangang, 1, [], "  notenallergie ");

  assert.equal(line.note, "notenallergie");
});

for (const note of [null, "", "   "]) {
  test(`the note ${JSON.stringify(note)} counts as no note`, () => {
    assert.equal(emptyOrder().addLine(babiPangang, 1, [], note).note, null);
  });
}

test("a note may be 100 characters long but not longer", () => {
  assert.equal(emptyOrder().addLine(babiPangang, 1, [], "é".repeat(100)).note?.length, 100);
  assert.throws(() => emptyOrder().addLine(babiPangang, 1, [], "é".repeat(101)), RuleError);
});

test("the total is the sum of quantity times price for every line", () => {
  const order = emptyOrder();
  order.addLine(babiPangang, 2, [], null);
  order.addLine(dameBlanche, 3, [], null);

  assert.equal(order.total.cents, 2 * 1670 + 3 * 600);
});

for (const quantity of [0, -1, 100, 1.5, Number.NaN]) {
  test(`a quantity of ${quantity} is refused`, () => {
    assert.throws(() => emptyOrder().addLine(babiPangang, quantity, [], null), RuleError);
  });
}

test("a line that is not sent can be removed", () => {
  const order = emptyOrder();
  order.addLine(babiPangang, 1, [], null);

  order.removeLine(1);

  assert.equal(order.lines.length, 0);
});

test("a sent line cannot be removed", () => {
  const order = new Order(10, tableFour, openedAt, [sentLine(1)]);

  assert.throws(() => order.removeLine(1), RuleError);
  assert.equal(order.lines.length, 1);
});

test("removing a line that is not on the order is refused", () => {
  assert.throws(() => emptyOrder().removeLine(7), NotFoundError);
});

test("sending marks only the pending lines as sent", () => {
  const order = new Order(10, tableFour, openedAt, [sentLine(1)]);
  order.addLine(dameBlanche, 1, [], null);

  const sent = order.sendPendingLines();

  assert.deepEqual(
    sent.map((line) => line.number),
    [2],
  );
  assert.equal(order.pendingLines.length, 0);
});

test("sending without pending lines is refused", () => {
  const order = new Order(10, tableFour, openedAt, [sentLine(1)]);

  assert.throws(() => order.sendPendingLines(), RuleError);
});

test("paying closes the order", () => {
  const order = new Order(10, tableFour, openedAt, [sentLine(1)]);

  order.pay();

  assert.equal(order.isPaid, true);
});

test("an order without lines can be paid", () => {
  const order = emptyOrder();

  order.pay();

  assert.equal(order.isPaid, true);
});

test("paying is refused while lines are not sent to the kitchen", () => {
  const order = emptyOrder();
  order.addLine(babiPangang, 1, [], null);

  assert.throws(() => order.pay(), RuleError);
  assert.equal(order.isPaid, false);
});

test("a paid order accepts no new lines and no second payment", () => {
  const order = new Order(10, tableFour, openedAt, [sentLine(1)]);
  order.pay();

  assert.throws(() => order.addLine(dameBlanche, 1, [], null), RuleError);
  assert.throws(() => order.pay(), RuleError);
});
