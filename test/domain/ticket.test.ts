import assert from "node:assert/strict";
import { test } from "node:test";
import { RuleError, Ticket } from "../../src/domain/index.js";
import { openedAt, sentLine, tableFour } from "../support/builders.js";

const doneAt = new Date("2026-12-01T17:20:00Z");

test("marking a ticket done stores the moment", () => {
  const ticket = new Ticket(1, tableFour, openedAt, [sentLine(1)], null);

  ticket.markDone(doneAt);

  assert.equal(ticket.isDone, true);
  assert.equal(ticket.doneAt, doneAt);
});

test("a ticket cannot be marked done twice", () => {
  const ticket = new Ticket(1, tableFour, openedAt, [sentLine(1)], doneAt);

  assert.throws(() => ticket.markDone(new Date("2026-12-01T17:30:00Z")), RuleError);
  assert.equal(ticket.doneAt, doneAt);
});
