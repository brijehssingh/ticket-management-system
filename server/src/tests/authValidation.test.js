import assert from "node:assert/strict";
import test from "node:test";
import { validateRegistration } from "../utils/authValidation.js";

test("valid registration data passes", () => {
  const result = validateRegistration({
    name: "New User",
    email: "newuser@example.com",
    password: "secret123",
  });

  assert.equal(result, null);
});

test("invalid email is rejected", () => {
  const result = validateRegistration({
    name: "New User",
    email: "wrong-email",
    password: "secret123",
  });

  assert.equal(result, "Please enter a valid email address");
});

test("short password is rejected", () => {
  const result = validateRegistration({
    name: "New User",
    email: "newuser@example.com",
    password: "123",
  });

  assert.equal(result, "Password must contain at least 6 characters");
});
