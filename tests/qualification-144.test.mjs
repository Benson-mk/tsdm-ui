import { strict as assert } from "node:assert";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import process from "node:process";
import { test } from "node:test";
import { fileURLToPath, URL } from "node:url";

const inventory = JSON.parse(
  readFileSync(
    new URL("../scripts/qualification-144-acceptance.json", import.meta.url),
    "utf8",
  ),
);
const validator = fileURLToPath(
  new URL("../scripts/verify-qualification-144.mjs", import.meta.url),
);
const hash = "a".repeat(64);

for (const channel of ["msedge", "chrome"]) {
  test(`${channel}: exact acceptance cases pass and changed receipts fail`, () => {
    const root = mkdtempSync(join(tmpdir(), "tsdm-144-receipt-"));
    try {
      const receipt = join(root, "receipt.json");
      const complete = inventory.map((name) => ({
        name,
        status: "passed",
        retry: 0,
      }));
      const run = (cases) => {
        writeFileSync(
          receipt,
          JSON.stringify({
            status: "passed",
            candidate: { userscriptSha256: hash },
            runtime: { browserChannels: [channel] },
            cases,
          }),
        );
        const result = spawnSync(
          process.execPath,
          [validator, receipt, hash, channel, "acceptance"],
          { encoding: "utf8" },
        );
        assert.ifError(result.error);
        assert.notEqual(result.status, null);
        return result;
      };
      const positive = run([...complete].reverse());
      assert.equal(positive.status, 0, positive.stderr);
      const invalid = {
        partial: complete.slice(0, 1),
        skipped: [{ ...complete[0], status: "skipped" }, ...complete.slice(1)],
        failed: [{ ...complete[0], status: "failed" }, ...complete.slice(1)],
        retried: [{ ...complete[0], retry: 1 }, ...complete.slice(1)],
        duplicated: [complete[1], ...complete.slice(1)],
        unexpected: [
          { ...complete[0], name: "Unexpected case" },
          ...complete.slice(1),
        ],
      };
      for (const [label, cases] of Object.entries(invalid))
        assert.notEqual(run(cases).status, 0, label);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
}
