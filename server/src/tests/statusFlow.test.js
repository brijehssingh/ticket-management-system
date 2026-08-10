import assert from "node:assert/strict";
import test from "node:test";
import { canChangeStatus } from "../utils/statusFlow.js";

test("pending can move to in_progress", () => {
  assert.equal(canChangeStatus("pending", "in_progress"), true);
});

test("on_hold can return to in_progress", () => {
  assert.equal(canChangeStatus("on_hold", "in_progress"), true);
});

test("resolved is final", () => {
  assert.equal(canChangeStatus("resolved", "in_progress"), false);
});

test("an invalid jump is rejected", () => {
  assert.equal(canChangeStatus("pending", "resolved"), false);
});
