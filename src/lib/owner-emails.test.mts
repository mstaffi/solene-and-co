import assert from "node:assert/strict";
import test from "node:test";
import { isSiteOwner } from "./owner-emails.ts";

test("only listed owner emails can publish without checkout", () => {
  const owners = "Owner@Example.com, second@example.com";
  assert.equal(isSiteOwner("owner@example.com", owners), true);
  assert.equal(isSiteOwner(" SECOND@example.com ", owners), true);
  assert.equal(isSiteOwner("guest@example.com", owners), false);
  assert.equal(isSiteOwner("owner@example.com", ""), false);
  assert.equal(isSiteOwner(null, owners), false);
});
