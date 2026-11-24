import assert from "node:assert/strict";
import { test } from "node:test";
import { NotFoundError, Ticket } from "../../src/domain/index.js";
import { TicketService } from "../../src/logic/index.js";
import { openedAt, sentLine, tableFour } from "../support/builders.js";
import { FakeTicketRepository, FixedClock } from "../support/fakes.js";

const now = new Date("2026-12-01T18:15:00Z");

function setUp() {
  const tickets = new FakeTicketRepository([new Ticket(7, tableFour, openedAt, [sentLine(1)], null)]);
  return { service: new TicketService(tickets, new FixedClock(now)), tickets };
}

test("marking a ticket done stores the current time", async () => {
  const { service, tickets } = setUp();

  await service.markDone(7);

  assert.deepEqual(tickets.doneTickets, [{ ticketId: 7, doneAt: now }]);
});

test("a ticket that is done is no longer open", async () => {
  const { service } = setUp();

  await service.markDone(7);

  assert.equal((await service.getOpenTickets()).length, 0);
});

test("marking a ticket done twice is refused the second time", async () => {
  const { service, tickets } = setUp();
  await service.markDone(7);

  await assert.rejects(service.markDone(7), NotFoundError);
  assert.equal(tickets.doneTickets.length, 1);
});

test("marking an unknown ticket done is refused", async () => {
  const { service } = setUp();

  await assert.rejects(service.markDone(99), NotFoundError);
});
