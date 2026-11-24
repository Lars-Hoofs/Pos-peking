import assert from "node:assert/strict";
import { test } from "node:test";
import { NotFoundError, Order, RuleError } from "../../src/domain/index.js";
import { BillService } from "../../src/logic/index.js";
import { babiPangang, openedAt, sentLine, tableFour } from "../support/builders.js";
import { FakeOrderRepository, FixedClock } from "../support/fakes.js";

const now = new Date("2026-12-01T19:30:00Z");

function setUp() {
  const order = new Order(10, tableFour, openedAt, [sentLine(1)]);
  const orders = new FakeOrderRepository([order]);
  return { service: new BillService(orders, new FixedClock(now)), order, orders };
}

test("paying closes the order at the current time and returns it", async () => {
  const { service, order, orders } = setUp();

  const paid = await service.pay(4);

  assert.equal(paid, order);
  assert.deepEqual(orders.closedOrders, [{ orderId: 10, closedAt: now }]);
});

test("an order with lines that are not sent stays open", async () => {
  const { service, order, orders } = setUp();
  order.addLine(babiPangang, 1, [], null);

  await assert.rejects(service.pay(4), RuleError);
  assert.equal(orders.closedOrders.length, 0);
});

test("a table can be paid only once", async () => {
  const { service } = setUp();
  await service.pay(4);

  await assert.rejects(service.pay(4), NotFoundError);
});

test("paying a table that is not open is refused", async () => {
  const { service } = setUp();

  await assert.rejects(service.pay(9), NotFoundError);
});
