import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { basename, join } from "node:path";

const [root, ...packages] = process.argv.slice(2);
assert.ok(root && packages.length);
const readJSON = (path) => JSON.parse(readFileSync(path, "utf8"));
const identity = (file) => {
  const bytes = readFileSync(file);
  return {
    bytes: bytes.length,
    sha256: createHash("sha256").update(bytes).digest("hex"),
  };
};
const digest = identity(join(root, "candidate-fixed", "tsdm-ui.user.js"));
assert.deepEqual(identity("dist/tsdm-ui.user.js"), digest);
const build = readJSON(join(root, "candidate-fixed", "build-manifest.json"));
assert.deepEqual(
  { bytes: build.userscript.bytes, sha256: build.userscript.sha256 },
  digest,
);
const prototype = readJSON(
  join(root, "prototype-a-msedge", "capture-manifest.json"),
);
assert.deepEqual(prototype.errors, []);
for (const shot of prototype.screenshots)
  assert.equal(
    identity(join(root, "prototype-a-msedge", shot.file)).sha256,
    shot.sha256,
    shot.file,
  );

const pairs = new Map();
const timerEvidence = new Map();
const base = "33132c8a124d665f927dd72a8e5e8ebc25eb35da";
for (const name of packages) {
  const [, lane, channel] = basename(name).match(
    /^fixed-(core|effects|timers|loopback|adjunct)-(msedge|chrome)\.\w+$/,
  );
  const directory = join(root, name, "receipt");
  execFileSync(process.execPath, ["scripts/verify-evidence.mjs", directory], {
    stdio: "inherit",
  });
  const receipt = readJSON(join(directory, "receipt.json"));
  assert.deepEqual(receipt.runtime.browserChannels, [channel]);
  assert.equal(receipt.runtime.node, "v24.22.0");
  assert.match(receipt.runtime.npmUserAgent, /^npm\/11\.21\.1 /);
  assert.equal(receipt.candidate.sourceRevision, base);
  assert.equal(receipt.candidate.sourceDirty, true);
  assert.equal(receipt.candidate.userscriptSha256, digest.sha256);
  assert.equal(receipt.candidate.installedSha256, null);
  for (const [file, expected] of Object.entries(receipt.sourceManifest))
    if (expected && (file.startsWith("src/") || !file.includes("/")))
      assert.deepEqual(identity(file), expected, `${name}: ${file}`);
  for (const file of readdirSync(join(directory, "synthetic")).filter((file) =>
    file.endsWith(".ts"),
  )) {
    const source =
      file === "http-redirect-fixture.ts"
        ? `tests/${file}`
        : `tests/e2e/${file}`;
    assert.deepEqual(
      identity(join(directory, "synthetic", file)),
      receipt.sourceManifest[source],
      `${name}: ${source}`,
    );
  }
  const counts = {};
  let checkedLoopback = 0;
  let checkedStrict = 0;
  for (const entry of receipt.cases) {
    counts[entry.status] = (counts[entry.status] ?? 0) + 1;
    if (
      entry.status === "passed" &&
      entry.name.startsWith("J78.private-real-timer:")
    ) {
      assert.ok(
        entry.annotations.some(
          ({ type, description }) =>
            type === "browser-version" &&
            /^\d+(?:\.\d+){3}$/.test(description ?? "") &&
            receipt.runtime.observedBrowserVersions.includes(description),
        ),
        `${name}: observed private cadence must identify its browser version`,
      );
    }
    if (lane === "timers") {
      const urn = `${channel}:${entry.name}`;
      timerEvidence.set(
        urn,
        timerEvidence.get(urn) || entry.status === "passed",
      );
    }
    const core =
      lane === "core" ||
      lane === "effects" ||
      entry.name.startsWith("READER131.") ||
      entry.name.startsWith("FIXTURE134.");
    if (core) assert.equal(entry.status, "passed", entry.name);
    const data = entry.attachments
      .filter((file) => file.endsWith(".json"))
      .map((file) => readJSON(join(directory, file)));
    let hasBoundaryEvidence = false;
    for (const item of data) {
      if (!item || typeof item !== "object") continue;
      if (core && item.allowlist && item.ledger)
        for (const { allowed, ...row } of item.ledger) {
          assert.equal(allowed, true, entry.name);
          assert.ok(
            item.allowlist.some(
              ({ url, method, kind, body }) =>
                url === row.url &&
                method === row.method &&
                kind === row.kind &&
                body === row.body,
            ),
            entry.name,
          );
        }
      if (item.documents && item.script && item.expectedRefusals) {
        const refused = [];
        for (const row of item.ledger) {
          const { url, method, body, destination, status, location } = row;
          if (status === 404) {
            assert.equal(location, null, entry.name);
            refused.push({ url, method, body });
            continue;
          }
          assert.ok([200, 302].includes(status), entry.name);
          if (method === "POST") {
            assert.deepEqual({ url, body }, item.search.submission, entry.name);
            assert.equal(destination, "empty", entry.name);
          } else {
            assert.equal(method, "GET", entry.name);
            assert.equal(body, "", entry.name);
            assert.ok(
              (destination === "document" && item.documents.includes(url)) ||
                (destination === "script" && item.script === url) ||
                (destination === "empty" &&
                  (item.fetches.includes(url) ||
                    item.search?.resultURL === url)),
              entry.name,
            );
          }
        }
        assert.deepEqual(refused, item.expectedRefusals, entry.name);
        checkedLoopback += item.ledger.length;
        hasBoundaryEvidence = true;
      }
      for (const key of ["unused", "unconsumed", "refused", "expected"])
        if (core && Array.isArray(item[key])) {
          assert.deepEqual(item[key], [], `${entry.name}: ${key}`);
        }
      const rows = [item, item.actual, item.observed, item.ledger].find(
        (candidate) =>
          Array.isArray(candidate) &&
          candidate.length &&
          candidate.every((row) => row?.method && row?.url),
      );
      if (core && rows && !item.expectedRefusals) {
        assert.ok(
          rows.every(
            (row) =>
              row.allowed !== false &&
              row.disposition !== "refused" &&
              row.response !== "refused",
          ),
          entry.name,
        );
        checkedStrict += rows.length;
        hasBoundaryEvidence = true;
      }
      if (
        core &&
        entry.name.startsWith("J124.combined") &&
        Array.isArray(item.requests) &&
        Array.isArray(item.rejected)
      ) {
        assert.deepEqual(item.rejected, [], entry.name);
        assert.equal(item.requests.length, 8, entry.name);
        hasBoundaryEvidence = true;
      }
    }
    if (core) assert.ok(hasBoundaryEvidence, `No ledger: ${entry.name}`);
  }
  const titles = receipt.cases.map(({ name: title }) => title).sort();
  const pair = lane === "timers" && titles.length === 1 ? "cadence" : lane;
  const previous = pairs.get(pair);
  if (previous) {
    assert.deepEqual(titles, previous.titles);
    assert.notEqual(channel, previous.channel);
    previous.count++;
  } else pairs.set(pair, { titles, channel, count: 1 });
  console.log(
    JSON.stringify({
      package: name,
      status: receipt.status,
      manifest: identity(join(directory, "manifest.json")),
      browserVersions: receipt.runtime.observedBrowserVersions,
      counts,
      checkedLoopback,
      checkedStrict,
    }),
  );
}
for (const [lane, pair] of pairs)
  assert.equal(pair.count, 2, `${lane}: missing channel`);
if (timerEvidence.size) {
  assert.equal(timerEvidence.size, 10, "Expected five timer cases per channel");
  for (const [urn, verified] of timerEvidence)
    assert.equal(verified, true, urn);
}
