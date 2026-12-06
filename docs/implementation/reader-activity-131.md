# Keep routine Reader activity local and consequential states visible — #131

## Pre-edit failure inventory

- A delayed public Thread refresh or newest check inserts a band above Posts
  even with no failure or arrivals. Existing mid-scroll compensation is not a
  substitute for identical heading, title and first visible Post rectangles,
  particularly at scroll zero.
- Browser Back can return a retained Thread under the workspace-wide stale
  strip. The strip shifts Reader chrome, and the previous successful check
  time in Thread options does not establish a fresh check on return.
- A routine check needs a labelled, polite live region and accessible Details
  explaining what is retained and what was checked. At narrow widths an
  active row must fit below a wrapping mixed-script title and controls; the
  quiet heading must not retain that row's height.
- A refused check, waiting period, Retry, staged arrival, pending Send,
  rejected or unknown send, and writing conflict must not be hidden by quiet
  status. Read/credit/quota effects and genuine recovery stay visible where
  actions originate.
- Loading, waiting, inspecting, restoring and dismissing status must not
  dispatch a request, retry, reveal an arrival, start polling or check the
  account. Explicit newest check and reveal retain their existing boundaries.

The pre-agreed seam is the built production userscript in isolated Edge with
only forum HTTP substituted. Use real history, focus and storage. For this
ticket, Chrome, installed Tampermonkey and live forum activity are excluded.

## Replay

From the #131 worktree, install the locked dependencies and build. Run the
browser commands with shell escalation on this machine:

```sh
export PATH=/Users/benson/Documents/code/tsdm-ui/evidence/runs/38-edge-20261101/toolchain/node_modules/.bin:$PATH
npm ci --offline --no-audit --no-fund --logs-dir="$PWD/.npm-logs"
npm run build
TSDM_E2E_CHANNEL=msedge npm run test:e2e -- tests/e2e/reader-activity.spec.ts
TSDM_E2E_CHANNEL=msedge npm run test:e2e -- tests/e2e/thread-refresh.spec.ts --grep 'IM71\.failure-recovery'
npm run evidence:verify -- evidence/runs/<run-directory>
```

To replay the pre-edit reds, use `47916da` with only
`tests/e2e/reader-activity.spec.ts` overlaid from each red receipt's
`synthetic/reader-activity.spec.ts`. Build and select `READER131.desktop|READER131.narrow`
from the geometry red, or `READER131.consequences` from the induced red.
The original test snapshot and original failures remain intact. The induced
red refused one request after explicit Reveal; the corrected final fixture
allowlists that GET only once the action is deliberately activated.

The broader scoped gate used:

```sh
TSDM_E2E_CHANNEL=msedge npm run test:e2e -- \
  tests/e2e/{reader-activity,thread-checks,thread-refresh,navigation-history,pending-replies,edit-post,task-canvas,safe-area-edges,visual-viewport,browser-edges,board-reader-controls,integrated-journey,downloads,private-history,hongbao,reader-hierarchy}.spec.ts \
  --grep 'READER131|UI89\.|UX99\.reader|REVIEW\.account-footer-thread|IM71\.|F79\.public|J12[24]\.|UX111\.(sending|retry:|unknown:|other-tab|target-navigation|risk-keyboard)|UX61\.(conflict|uncertain)-disclosure|CANVAS128\.|IM7[34]\.|UI92\.|UI93\.recovery-error|CONTROLS129\.|J8\.(download-restored|download-passive|download-current-cache)|J76\.private-(open|page-retry|context-return)|J7\.packet-publication|UX55\.' \
  --grep-invert 'real-timer|IM71\.(failure-recovery|auto-policy|search-priority)|F79\.public-context-review|UI92\.(browsing-edges|matrix-(375|504|589|714|717|734|767|768|779|959):)' \
  --timeout=20000 --workers=3 --output=test-results/reader-activity-131-sealed
```

## Evidence

- The pre-edit baseline receipt, including existing induced Send, conflict,
  safe recovery, credit/quota and read-effect coverage, is
  `evidence/runs/2026-11-28T19-41-13.977Z-msedge-eGqPpS`.
  The repeatable geometry red is
  `evidence/runs/2026-11-28T19-42-15.486Z-msedge-gb7EQu`; the induced refusal
  and staged arrival red is
  `evidence/runs/2026-11-28T19-43-20.609Z-msedge-1rdqvC`. Pending Refresh
  moved `pid101` from 213.265625 to 243.4375 CSS px at desktop scroll zero.
  Actual Back moved the heading down and caused title compaction. The
  Reader had no named polite activity region or routine Details.
- The final userscript SHA-256 is
  `88295fe49434fb50fb622419f58091efb19a744487bc0e16588298be3ef4224a`.
  The focused regression receipt is
  `evidence/runs/2026-11-28T19-53-54.815Z-msedge-i0wChz` (20/20); the
  scoped final receipt is `evidence/runs/2026-11-28T19-54-25.000Z-msedge-CST9sI`
  (149/149); the final real-time receipt is
  `evidence/runs/2026-11-28T19-54-41.141Z-msedge-aO6GT5` (2/2). Default idle
  produced no request in 121.004 seconds. The cooldown journey did not
  retry automatically and resumed only on explicit Refresh. The exact
  baseline and candidate userscripts and their SHA-256 sums are also
  retained under `evidence/runs/reader-activity-131-builds/`.
  Build, typecheck, zero-warning lint, scoped format and whitespace checks
  passed. The built portable client entry is byte-identical to baseline.
- In Edge `158.0.4370.45` at 1440 × 900, the heading, title and `pid101`
  rectangles were exactly equal through quiet, held Refresh, completion,
  actual Back and fresh Refresh after Back (`pid101` top: 234.46875 CSS px).
  Opening Details used keyboard activation and Escape restored its trigger
  without moving the heading or replaying requests. At 390, 768 and
  959 CSS px with 150% text, the active line measured 30.4375 px high and
  sat below both title and controls, never intersected them, and contributed
  zero width or height to the quiet row. The 959 sample uses forced colors.
- The synthetic ledger records exact method, URL, body and navigation
  flag; it aborts every unapproved request and checks that the full
  allowlist was consumed. The first distant newest check establishes a
  baseline; the second stages the new Post without opening it. A subsequent
  refusal leaves cooldown and Retry beside the staged Reveal. Only explicit
  Reveal issues the final page-2 GET and opens Post `204`.
- Edge uses the real layout, workspace, browser history, and userscript
  bundle. Accessibility evidence is the named status, `aria-live="polite"`,
  `aria-atomic="true"`, actual keyboard operation and focus return, and
  browser accessibility snapshots. It is not a screen-reader speech,
  physical keyboard/IME, or installed-host qualification.

Inherited deviations were reproduced from a clean `git archive 47916da`
using the same Edge build tooling: eleven legacy narrow safe-area cases
assert the superseded bottom-inset owner
(`base-47916da.3o3Syn/evidence/runs/2026-11-28T19-46-28.854Z-msedge-FBv3RS`);
the legacy `IM71.search-priority` expects an unrelated Reader beside
Search, and `F79.public-context-review` does not reach its source editor
(`base-47916da.3o3Syn/evidence/runs/2026-11-28T19-51-05.161Z-msedge-BbRAVk`).
Neither was changed by this ticket. The three return-glyph cases in the
latter baseline receipt and the old fixed Shift+Tab count from
`2026-11-28T19-49-57.326Z-msedge-jcHxRK` pass in the final scoped run.

## Acceptance

- [x] Exact desktop title, heading and visible Post geometry across actual delayed Refresh, restoration and completion; named polite status and truthful keyboard Details.
- [x] Wrapping mixed-script titles and controls remain unobscured below 960 CSS px; quiet narrow heading returns without a reserved activity row.
- [x] Pending Send, refusal and cooldown, unknown outcome, conflict and safe retry/check controls stay visible; material notices stay next to their controls.
- [x] Distant arrivals require explicit Reveal; strict request ledgers and real timers show no introduced request, retry, polling, reveal or account check.
- [x] Pre-edit product reds, final Edge receipts, exact build hashes and replay commands are retained and verified. Chrome is deferred to #134.

## Trade-offs

- Keep one text line reserved in desktop Reader chrome. This costs a small
  quiet baseline reserve, but no routine transition changes the heading,
  title, or Post position. Small columns may ellipsize the compact text;
  Details still carries the full explanation.
- Let narrow Readers add a non-overlapping in-flow line, then remove it
  from flow while retaining the live region. Narrow activity can temporarily
  reduce the reading area. Preserve the reader-relative position for a new
  transient inset, the existing same-width latest threshold, and the exact
  glyph as a history fallback when the restored heading covers it. Exact
  Post destinations keep their existing anchor precedence.
- Put the 44 px Details trigger beside the Thread title instead of widening
  the Page/Refresh/Latest rail. This reduces title width and adds a tab stop,
  but keeps the existing Page/Refresh/Latest controls from wrapping when
  Latest becomes qualified. The read-only nonmodal popover does not block
  other controls or change automatic-check policy; it takes an activation
  to read the full explanation.
- Treat a successful check timestamp inherited on Back as historical,
  not fresh on return. The layout records freshness only for the current
  visit and describes the requested page rather than implying every
  retained Post was rechecked. Plainer quiet copy and an assistive
  completion message keep the narrow heading free of a persistent row.
- Move only public Reader-owned routine state. Non-Reader loads, private
  destinations, workspace recovery, failures, staged Reveal, and write
  outcomes keep their existing owners and disclosures. Actionable state
  can still take space. Existing explicit same-range Refresh/follow
  behavior is not changed by the presentation.
- Use real Edge/HTTP gates, a real two-minute default/cooldown wait, and
  scoped neighboring journeys instead of changing time or mocking
  workspace behavior in the ticket fixture. This is slower and fixture
  maintenance is explicit, but makes unexpected effects observable.
  Chrome, physical AT and installed/live checks remain separate.
- Keep screenshots, browser receipts and executable copies out of Git.
  This avoids committing generated artifacts, but the ignored run
  directories must be kept or regenerated for attachment readback.

No API, persistence, authority, or protocol changed. The decisions are
reversible; none required an early BDFL review.
