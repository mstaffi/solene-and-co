import assert from "node:assert/strict";
import { test } from "node:test";
import { guestInvitePath, normalizeInviteCode } from "./invite.ts";

test("accepts a 32-character invitation code", () => {
  assert.equal(normalizeInviteCode("A1B2C3D4E5F60718293A4B5C6D7E8F90"), "a1b2c3d4e5f60718293a4b5c6d7e8f90");
});

test("rejects a missing or shortened invitation code", () => {
  assert.equal(normalizeInviteCode(""), "");
  assert.equal(normalizeInviteCode("abc"), "");
  assert.equal(normalizeInviteCode("not-a-code"), "");
});

test("builds a private guest path", () => {
  assert.equal(
    guestInvitePath("chateau-rose", "a1b2c3d4e5f60718293a4b5c6d7e8f90"),
    "/i/chateau-rose?invite=a1b2c3d4e5f60718293a4b5c6d7e8f90",
  );
});
