import assert from "node:assert/strict";
import { test } from "node:test";
import { NotFoundError, RuleError } from "../../src/domain/index.js";
import { OrderService } from "../../src/logic/index.js";
import {
  babiPangang,
  dameBlanche,
  emptyOrder,
  extraSpicy,
  openedAt,
  withoutCream,
  withoutOnion,
} from "../support/builders.js";
import { FakeMenuRepository, FakeOrderRepository, FakeTicketRepository, FixedClock } from "../support/fakes.js";

const now = new Date("2026-12-01T18:00:00Z");

function setUp() {
  const order = emptyOrder();
  const orders = new FakeOrderRepository([order]);
  const tickets = new FakeTicketRepository();
  const menu = new FakeMenuRepository([babiPangang, dameBlanche], [withoutOnion, extraSpicy, withoutCream]);
  const service = new OrderService(orders, menu, tickets, new FixedClock(now));
  return { service, order, orders, tickets };
}

test("adding a line stores it with the chosen wishes", async () => {
  const { service, orders } = setUp();

  await service.addLine({ tableId: 4, productId: 1, quantity: 2, wishIds: [2], note: "" });

  const [line] = orders.addedLines;
  assert.equal(line?.product, babiPangang);
  assert.equal(line?.quantity, 2);
  assert.deepEqual(line?.wishes, [extraSpicy]);
});

test("the wishes of a product are those of its category", async () => {
  const { service } = setUp();

  assert.deepEqual(await service.getWishesFor(babiPangang), [withoutOnion, extraSpicy]);
  assert.deepEqual(await service.getWishesFor(dameBlanche), [withoutCream]);
});

test("a wish of another category is refused", async () => {
  const { service, orders } = setUp();

  await assert.rejects(service.addLine({ tableId: 4, productId: 1, quantity: 1, wishIds: [3], note: "" }), NotFoundError);
  assert.equal(orders.addedLines.length, 0);
});

test("adding a line stores the note for the kitchen", async () => {
  const { service, orders } = setUp();

  await service.addLine({ tableId: 4, productId: 1, quantity: 1, wishIds: [], note: "notenallergie" });

  assert.equal(orders.addedLines[0]?.note, "notenallergie");
});

test("a wish that is chosen twice is stored once", async () => {
  const { service, orders } = setUp();

  await service.addLine({ tableId: 4, productId: 1, quantity: 1, wishIds: [1, 1], note: "" });

  assert.deepEqual(orders.addedLines[0]?.wishes, [withoutOnion]);
});

test("adding a line to a table that is not open is refused", async () => {
  const { service, orders } = setUp();

  await assert.rejects(service.addLine({ tableId: 9, productId: 1, quantity: 1, wishIds: [], note: "" }), NotFoundError);
  assert.equal(orders.addedLines.length, 0);
});

test("adding a product that is not on the menu is refused", async () => {
  const { service } = setUp();

  await assert.rejects(service.addLine({ tableId: 4, productId: 99, quantity: 1, wishIds: [], note: "" }), NotFoundError);
});

test("adding a line with an unknown wish is refused", async () => {
  const { service, orders } = setUp();

  await assert.rejects(service.addLine({ tableId: 4, productId: 1, quantity: 1, wishIds: [1, 99], note: "" }), NotFoundError);
  assert.equal(orders.addedLines.length, 0);
});

test("a line with an invalid quantity is not stored", async () => {
  const { service, orders } = setUp();

  await assert.rejects(service.addLine({ tableId: 4, productId: 1, quantity: 0, wishIds: [], note: "" }), RuleError);
  assert.equal(orders.addedLines.length, 0);
});

test("removing a pending line removes it from the stored order", async () => {
  const { service, orders } = setUp();
  await service.addLine({ tableId: 4, productId: 1, quantity: 1, wishIds: [], note: "" });

  await service.removeLine(4, 1);

  assert.deepEqual(orders.removedLineNumbers, [1]);
});

test("a sent line is not removed from the stored order", async () => {
  const { service, orders } = setUp();
  await service.addLine({ tableId: 4, productId: 1, quantity: 1, wishIds: [], note: "" });
  await service.sendToKitchen(4);

  await assert.rejects(service.removeLine(4, 1), RuleError);
  assert.equal(orders.removedLineNumbers.length, 0);
});

test("sending to the kitchen creates one ticket at the current time", async () => {
  const { service, order, tickets } = setUp();
  await service.addLine({ tableId: 4, productId: 1, quantity: 1, wishIds: [], note: "" });

  await service.sendToKitchen(4);

  assert.deepEqual(tickets.createdTickets, [{ orderId: order.id, createdAt: now }]);
});

test("sending to the kitchen returns the order that was sent", async () => {
  const { service, order } = setUp();
  await service.addLine({ tableId: 4, productId: 1, quantity: 1, wishIds: [], note: "" });

  assert.equal(await service.sendToKitchen(4), order);
});

test("sending an order without new lines creates no ticket", async () => {
  const { service, tickets } = setUp();

  await assert.rejects(service.sendToKitchen(4), RuleError);
  assert.equal(tickets.createdTickets.length, 0);
});

test("the opening time of the order is not changed by adding lines", async () => {
  const { service } = setUp();
  await service.addLine({ tableId: 4, productId: 2, quantity: 1, wishIds: [], note: "" });

  assert.equal((await service.getOrder(4)).openedAt, openedAt);
});
