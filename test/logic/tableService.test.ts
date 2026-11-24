import assert from "node:assert/strict";
import { test } from "node:test";
import { DiningTable, NotFoundError } from "../../src/domain/index.js";
import { TableService } from "../../src/logic/index.js";
import { babiPangang, emptyOrder, openedAt, tableFour } from "../support/builders.js";
import { FakeOrderRepository, FakeTableRepository, FixedClock } from "../support/fakes.js";

const tableFive = new DiningTable(5, "5");

function setUp(orders = new FakeOrderRepository()) {
  const service = new TableService(new FakeTableRepository([tableFour, tableFive]), orders, new FixedClock(openedAt));
  return { service, orders };
}

test("the overview shows since when a table is open", async () => {
  const { service } = setUp(new FakeOrderRepository([emptyOrder()]));

  const overview = await service.getOverview();

  assert.deepEqual(
    overview.map((status) => [status.table.name, status.openedAt]),
    [
      ["4", openedAt],
      ["5", null],
    ],
  );
});

test("the overview marks a table with lines that are not sent yet", async () => {
  const order = emptyOrder();
  order.addLine(babiPangang, 1, [], null);
  const { service } = setUp(new FakeOrderRepository([order]));

  const overview = await service.getOverview();

  assert.deepEqual(
    overview.map((status) => status.hasPendingLines),
    [true, false],
  );
});

test("opening a table starts an order at the current time", async () => {
  const { service, orders } = setUp();

  await service.open(5);

  const order = await orders.findOpenByTable(5);
  assert.equal(order?.openedAt, openedAt);
});

test("opening a table that is already open keeps the existing order", async () => {
  const existing = emptyOrder();
  const { service, orders } = setUp(new FakeOrderRepository([existing]));

  await service.open(4);

  assert.equal(await orders.findOpenByTable(4), existing);
});

test("opening a table that does not exist is refused", async () => {
  const { service } = setUp();

  await assert.rejects(service.open(99), NotFoundError);
});
