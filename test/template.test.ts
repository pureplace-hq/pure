import assert from "node:assert/strict";
import { test } from "node:test";
import { resolveTemplate } from "../src/generator/html.js";

test("uses the gallery template by default", () => {
  assert.equal(resolveTemplate(undefined), resolveTemplate("gallery"));
});

test("resolves the journal template", () => {
  assert.equal(resolveTemplate("journal"), "journal.ejs");
});

test("rejects unknown templates", () => {
  assert.throws(() => resolveTemplate("missing"), /Unknown template "missing"/);
});
