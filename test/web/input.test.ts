import assert from "node:assert/strict";
import { test } from "node:test";
import {
  accessCode,
  formFields,
  id,
  idList,
  optionalId,
  optionalText,
  quantity,
  ValidationError,
} from "../../src/web/input.js";

test("an id of digits is read as a number", () => {
  assert.equal(id("12", "De tafel"), 12);
});

for (const value of ["0", "-1", "1.5", "abc", "", " 3", "1 OR 1=1", "12345678901", undefined, ["1"]]) {
  test(`the id ${JSON.stringify(value)} is refused`, () => {
    assert.throws(() => id(value, "De tafel"), new ValidationError("De tafel is ongeldig."));
  });
}

test("an optional id may be left out but not be invalid", () => {
  assert.equal(optionalId(undefined, "De categorie"), null);
  assert.equal(optionalId("", "De categorie"), null);
  assert.equal(optionalId("3", "De categorie"), 3);
  assert.throws(() => optionalId("x", "De categorie"), ValidationError);
});

test("a list of ids accepts none, one or several values", () => {
  assert.deepEqual(idList(undefined, "De wens"), []);
  assert.deepEqual(idList("3", "De wens"), [3]);
  assert.deepEqual(idList(["3", "5"], "De wens"), [3, 5]);
});

test("a list with one invalid id is refused", () => {
  assert.throws(() => idList(["3", "x"], "De wens"), ValidationError);
});

test("an optional text may be left out but must be one text", () => {
  assert.equal(optionalText(undefined, "De eigen tekst"), "");
  assert.equal(optionalText("saus apart", "De eigen tekst"), "saus apart");
  assert.throws(() => optionalText(["a", "b"], "De eigen tekst"), ValidationError);
});

test("a quantity of digits is read as a number", () => {
  assert.equal(quantity(" 12 "), 12);
});

for (const value of ["", "abc", "1.5", "-2", "100", "１２", undefined]) {
  test(`the quantity ${JSON.stringify(value)} is refused`, () => {
    assert.throws(() => quantity(value), ValidationError);
  });
}

test("a code of four digits is accepted", () => {
  assert.equal(accessCode("0420"), "0420");
});

for (const value of ["123", "12345", "12a4", " 1234", "", undefined]) {
  test(`the code ${JSON.stringify(value)} is refused`, () => {
    assert.throws(() => accessCode(value), ValidationError);
  });
}

test("a missing form body gives no fields", () => {
  assert.deepEqual(formFields(undefined), {});
});
