import assert from "node:assert/strict";
import { test } from "node:test";
import { Role, RuleError, Staff } from "../../src/domain/index.js";
import { AuthService, ScryptCodeHasher } from "../../src/logic/index.js";
import { FakeStaffRepository, PlainCodeVerifier } from "../support/fakes.js";

const lars = new Staff(1, "Lars", Role.Waiter);
const kitchen = new Staff(2, "Keuken", Role.Kitchen);

function authService(): AuthService {
  const staff = new FakeStaffRepository([
    { staff: lars, codeHash: "1111" },
    { staff: kitchen, codeHash: "3333" },
  ]);
  return new AuthService(staff, new PlainCodeVerifier());
}

test("logging in with the right code returns the staff member", async () => {
  assert.equal(await authService().logIn(2, "3333"), kitchen);
});

test("logging in with the code of someone else is refused", async () => {
  await assert.rejects(authService().logIn(1, "3333"), RuleError);
});

test("logging in as an unknown staff member is refused", async () => {
  await assert.rejects(authService().logIn(99, "1111"), RuleError);
});

test("a scrypt hash matches only the code it was made from", async () => {
  const hasher = new ScryptCodeHasher();
  const hash = hasher.hash("1234");

  assert.equal(await hasher.matches("1234", hash), true);
  assert.equal(await hasher.matches("4321", hash), false);
});

test("two hashes of the same code differ because of the salt", () => {
  const hasher = new ScryptCodeHasher();

  assert.notEqual(hasher.hash("1234"), hasher.hash("1234"));
});

test("a stored hash without a salt is reported as broken", async () => {
  await assert.rejects(new ScryptCodeHasher().matches("1234", "not-a-hash"), /salt:hash/);
});
