import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, test } from "node:test";
import { generateHTML } from "../src/generator/html.js";
import { getPhotoPaths } from "../src/generator/image.js";
import { generateRSSFeed } from "../src/generator/rss.js";
import { PostData, PureConfig } from "../src/types.js";

const posts: PostData[] = [
  {
    timestamp: "2025-01-15T10:30:00",
    title: "Beach",
    images: [
      { path: "a.jpg", hashedPath: "photos/a1.jpg", width: 1, height: 1 },
    ],
  },
];
const config: PureConfig = { baseUrl: "https://example.com", posts };

let outputDir: string;

beforeEach(() => {
  outputDir = fs.mkdtempSync(path.join(os.tmpdir(), "pure-test-"));
});

afterEach(() => {
  fs.rmSync(outputDir, { recursive: true, force: true });
});

function readFeed(prefix: string): string {
  generateRSSFeed(posts, config, prefix, outputDir);
  return fs.readFileSync(path.join(outputDir, "feed.xml"), "utf-8");
}

test("feed links include the prefix", () => {
  const feed = readFeed("abc123");
  assert.equal(
    feed.split("<link>https://example.com/abc123/</link>").length - 1,
    2,
  );
  assert.match(feed, /href="https:\/\/example\.com\/abc123\/feed\.xml"/);
  assert.match(feed, /https:\/\/example\.com\/photos\/a1\.jpg/);
});

test("feed links point to the root without a prefix", () => {
  const feed = readFeed("");
  assert.equal(feed.split("<link>https://example.com</link>").length - 1, 2);
  assert.match(feed, /href="https:\/\/example\.com\/feed\.xml"/);
});

for (const template of ["gallery", "journal"]) {
  test(`${template} is noindex only under a prefix`, () => {
    const render = (prefix: string) => {
      generateHTML(posts, { ...config, template }, prefix, outputDir);
      return fs.readFileSync(path.join(outputDir, "index.html"), "utf-8");
    };
    assert.match(render("abc123"), /<meta name="robots" content="noindex">/);
    assert.doesNotMatch(render(""), /noindex/);
  });
}

test("pages link to shared photos relative to their prefix", () => {
  for (const [prefix, expected] of [
    ["", "photos/a1.jpg"],
    ["abc123", "../photos/a1.jpg"],
    ["family/abc123", "../../photos/a1.jpg"],
  ]) {
    generateHTML(posts, config, prefix, outputDir);
    const html = fs.readFileSync(path.join(outputDir, "index.html"), "utf-8");
    assert.ok(html.includes(`href="${expected}"`), prefix);
  }
});

test("photo names depend on photoSecret but not on the prefixes", () => {
  const name = (overrides: Partial<PureConfig>) =>
    getPhotoPaths("trip/a.jpg", Buffer.from("photo"), {
      ...config,
      ...overrides,
    }).hashedPath;

  const original = name({ prefixes: ["one"], photoSecret: "x" });
  assert.match(original, /^photos\/[0-9a-f]{32}\.jpg$/);
  assert.equal(name({ prefixes: ["one", "two"], photoSecret: "x" }), original);
  assert.notEqual(name({ prefixes: ["one"], photoSecret: "y" }), original);
  assert.match(name({}), /^trip\/[0-9a-f]{8}\.jpg$/);
});
