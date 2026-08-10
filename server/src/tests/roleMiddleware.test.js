import assert from "node:assert/strict";
import test from "node:test";
import { allowRoles } from "../middleware/auth.js";

function makeResponse() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.body = data;
      return this;
    },
  };
}

test("admin role passes an admin-only route", () => {
  const request = { user: { role: "admin" } };
  const response = makeResponse();
  let nextWasCalled = false;

  allowRoles("admin")(request, response, () => {
    nextWasCalled = true;
  });

  assert.equal(nextWasCalled, true);
  assert.equal(response.statusCode, 200);
});

test("engineer role is blocked from an admin-only route", () => {
  const request = { user: { role: "engineer" } };
  const response = makeResponse();
  let nextWasCalled = false;

  allowRoles("admin")(request, response, () => {
    nextWasCalled = true;
  });

  assert.equal(nextWasCalled, false);
  assert.equal(response.statusCode, 403);
  assert.equal(response.body.message, "You do not have permission for this action");
});
