import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("security.txt has a contact and expires more than 30 days from now, so it gets renewed before it lapses", () => {
  const text = readFileSync(new URL("../../.well-known/security.txt", import.meta.url), "utf8");
  assert.match(text, /^Contact: https:\/\//m);
  const expires = new Date(text.match(/^Expires: (.+)$/m)[1]);
  assert.ok(expires - Date.now() > 30 * 86_400_000, `security.txt expires ${expires.toISOString()}; move it a year out`);
});
