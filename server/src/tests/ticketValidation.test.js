import assert from "node:assert/strict";
import test from "node:test";
import { isValidPriority } from "../utils/ticketValidation.js";

test("supported ticket priorities pass validation", () => {
  assert.equal(isValidPriority("low"), true);
  assert.equal(isValidPriority("medium"), true);
  assert.equal(isValidPriority("high"), true);
});

test("unknown ticket priority is rejected", () => {
  assert.equal(isValidPriority("urgent"), false);
});
