import assert from "node:assert/strict";
import { test } from "node:test";
import { Role, Staff } from "../../src/domain/index.js";
import { SessionStore } from "../../src/web/sessionStore.js";
import { FixedClock } from "../support/fakes.js";

const lars = new Staff(1, "Lars", Role.Waiter);

function setUp() {
  const clock = new FixedClock(new Date("2026-12-01T17:00:00Z"));
  return { sessions: new SessionStore(clock), clock };
}

test("a started session finds its staff member by token", () => {
  const { sessions } = setUp();

  const token = sessions.start(lars);

  assert.equal(sessions.find(token), lars);
});

test("every session gets its own token", () => {
  const { sessions } = setUp();

  assert.notEqual(sessions.start(lars), sessions.start(lars));
});

test("an unknown token finds nobody", () => {
  const { sessions } = setUp();

  assert.equal(sessions.find("unknown"), null);
});

test("an ended session finds nobody", () => {
  const { sessions } = setUp();
  const token = sessions.start(lars);

  sessions.end(token);

  assert.equal(sessions.find(token), null);
});

test("a session expires after its lifetime", () => {
  const { sessions, clock } = setUp();
  const token = sessions.start(lars);

  clock.advance(SessionStore.lifetimeMs - 1);
  assert.equal(sessions.find(token), lars);

  clock.advance(1);
  assert.equal(sessions.find(token), null);
});
