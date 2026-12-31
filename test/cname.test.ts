import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, test } from "node:test";
import { generateCNAME } from "../src/generator/file.js";

let outputDir: string;

beforeEach(() => {
  outputDir = fs.mkdtempSync(path.join(os.tmpdir(), "pure-test-"));
});

afterEach(() => {
  fs.rmSync(outputDir, { recursive: true, force: true });
});

test("writes the baseUrl domain when cname is true", () => {
  generateCNAME(
    { baseUrl: "https://photos.example.com", cname: true, posts: [] },
    outputDir,
  );
  assert.equal(
    fs.readFileSync(path.join(outputDir, "CNAME"), "utf-8"),
    "photos.example.com",
  );
});

test("does not write CNAME when cname is not set", () => {
  generateCNAME(
    { baseUrl: "https://photos.example.com", posts: [] },
    outputDir,
  );
  assert.equal(fs.existsSync(path.join(outputDir, "CNAME")), false);
});

test("does not write CNAME without a baseUrl", () => {
  generateCNAME({ cname: true, posts: [] }, outputDir);
  assert.equal(fs.existsSync(path.join(outputDir, "CNAME")), false);
});
