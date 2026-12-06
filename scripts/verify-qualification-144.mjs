import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const [file, hash, channel, lane] = process.argv.slice(2);
assert.ok(["msedge", "chrome"].includes(channel));
const receipt = JSON.parse(readFileSync(file, "utf8"));
assert.equal(receipt.candidate.userscriptSha256, hash);
assert.deepEqual(receipt.runtime.browserChannels, [channel]);
assert.ok(receipt.cases.length > 0);
const names = receipt.cases.map(({ name }) => name).sort();
const historicalCases = [
  "UI85.character-fallback-changed-text: accepted revised content never selects matching text from another post",
  "UI85.character-fallback-missing-post: accepted revised content never selects matching text from another post",
];
assert.ok(["acceptance", "historical", "focused"].includes(lane));
if (lane === "acceptance") {
  const inventory = JSON.parse(
    readFileSync(
      new URL("./qualification-144-acceptance.json", import.meta.url),
      "utf8",
    ),
  );
  assert.deepEqual(
    names,
    inventory,
    "Acceptance case names differ from the frozen inventory",
  );
}
if (lane === "historical") assert.deepEqual(names, historicalCases);
for (const { name, status, retry } of receipt.cases) {
  assert.equal(retry, 0, `Unexpected retry: ${name}`);
  if (lane !== "historical") assert.equal(status, "passed", name);
}
if (lane !== "historical") assert.equal(receipt.status, "passed");
