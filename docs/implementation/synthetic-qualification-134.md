# Task Canvas synthetic integration qualification — #134

The #127–#133 implementation commits are present at base
`33132c8a124d665f927dd72a8e5e8ebc25eb35da`. This continuation corrects the
desktop header containment regression and makes the existing loopback HTTP
fixture fail closed. It adds no storage, workflow, or forum capability.

## Candidate and replay

All package directories below are relative to the coordinator's original
#134 evidence root.
The **new** immutable candidate is `candidate-fixed/tsdm-ui.user.js`,
**2,605,225 bytes**, SHA-256
`d6c96516372e48916e7d951e411ea2bd73f5e88cb3653aa240019f62cd9e6060`.
The package also retains the source base, exact production patch, Vite build
manifest, metadata and checksum. `dist/tsdm-ui.user.js` is byte-compared
with the read-only archive before and after each run. Receipts show the
pre-commit base plus dirty qualification worktree, and contain per-file
source hashes. Earlier `candidate/`, the old broad runs and their
`handoff/` remain separate, with a different candidate digest.

From the checkout of the candidate being replayed, select the pinned
toolchain in `PATH`. Set `TSDM_REPLAY_CANDIDATE` to the archived
candidate directory containing `tsdm-ui.user.js` and `SHA256SUMS`
(`#134` used `candidate-fixed`). Set `TSDM_REPLAY_EVIDENCE` to a separate,
existing output directory. Set `REPLAY_SCRIPT` to
`scripts/replay-qualification-134.sh` in the review-fixes checkout (use an
absolute path when replaying a different checkout).

```sh
export PATH="$PINNED_TOOLCHAIN_BIN:$PATH"
export TSDM_REPLAY_CANDIDATE TSDM_REPLAY_EVIDENCE
npm ci --offline
npm run build
cmp dist/tsdm-ui.user.js "$TSDM_REPLAY_CANDIDATE/tsdm-ui.user.js"
for channel in msedge chrome; do
  for lane in core effects loopback adjunct timers; do
    /bin/bash "$REPLAY_SCRIPT" "$channel" "$lane"
  done
done
```

This writes new `replay-*` packages; it does not update `fixed-*` evidence.
The baseline checkout for reproducing the table is `1d05aa3` (whose built
bytes match `candidate-fixed`). For a later review candidate, use its exact
commit and archive; the core selector also picks up its `REVIEW126` tests.

The command above is for recreating the candidate in a clean checkout; the
qualification built it once using Node `24.22.0` and npm `11.21.1`.
Launch every browser command using shell escalation, without a named profile.
Playwright uses the actual Edge and Chrome channels in disposable contexts,
not bundled Chromium. Application layout, workspace, editor, forum-client
logic, browser storage and history are real. Only synthetic forum HTTP is
substituted. Routed contexts are offline; the HTTPS redirect proxy's only
upstream is a local fixture. The existing cold media routes are restricted
to exact GET image targets and preserve deliberately late loads.

Each package has `command.sh`, `playwright.log`, `exit-status.txt`,
`receipt/manifest.json` and `receipt/receipt.json`; the latter maps each title
to its raw attachments. Use `npm run evidence:verify -- "$package/receipt"`
for individual packages. `scripts/verify-qualification-134.mjs` compares
the unchanged executable and production-source hashes, verifies package
manifests, confirms matching case selections and recorded channels, and
checks the core and loopback ledgers. An adjunct's nonzero result does not
invalidate its receipt and is not relabelled as a pass.

| Scope                                              | Edge `158.0.4370.45` package    | Chrome `158.0.8127.38` package  | Outcome per channel                                                                                          |
| -------------------------------------------------- | ------------------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Strict core                                        | `fixed-core-msedge.Hj6TDd/`     | `fixed-core-chrome.yHVJND/`     | **57 passed**, 499 files verified                                                                            |
| Strict shortcuts/effects                           | `fixed-effects-msedge.Ga7ngo/`  | `fixed-effects-chrome.R2y1jK/`  | **7 passed**, 137 files verified                                                                             |
| Strict loopback, including denial and legacy cases | `fixed-loopback-msedge.lQFoiB/` | `fixed-loopback-chrome.09e6mL/` | **14 passed, 2 failed, 5 timed out**, 144 files verified; only the seven authored denial probes were refused |
| Older offline, non-strict adjunct                  | `fixed-adjunct-msedge.bdgxtF/`  | `fixed-adjunct-chrome.hnma5g/`  | **75 passed, 13 failed, 3 timed out**, 395 files verified; not core coverage                                 |
| Real-time lane                                     | `fixed-timers-msedge.lmOKsc/`   | `fixed-timers-chrome.tEVc1L/`   | **4 passed, 1 context-setup timeout**, 114 files verified                                                    |
| Isolated real private cadence repeat               | `fixed-timers-msedge.vpPeEb/`   | `fixed-timers-chrome.k5lSzM/`   | **1 passed**, 101 files verified; original timeout retained                                                  |

The one-case timer repeat selects `TSDM_134_TIMER_GREP='J78\.private-real-timer:'`.
Taken together, all five timer behaviors are observed per channel on the
same candidate, not five passes from either first run. The standalone
repeat records the project channel, not an independently annotated
version. That is a gap in these historical receipts, which are not rewritten.
The verifier at `1d05aa3` reproduces their original verification. The hardened
verifier rejects an observed cadence without its own browser-version annotation;
new candidate runs supply it directly. Core, adjunct and original timer browser
runs completed before the collection wrapper failed when edited in flight. Their
exact commands,
Playwright results and checksummed receipts are retained; `wrapper-recovery.txt`
records the separate collection failure and manual verification. The
final `handoff-fixed/` contains the cross-package verifier output and
the source/fixture replay patch. The historic rendered prototype's 28
screenshot digests are also independently checked.

## Both failure-first corrections

- **Header:** The original `IM66.appearance-en` failed at **960 CSS px /
  150% text / Dark** in both channels. The native link ended at `963.1875`
  CSS px and the header's `scrollWidth` was `963`. Red packages are
  `repeat-msedge.jI2ftf/` and `repeat-chrome.Kcxwyv/`; the pre-#131
  historical comparison at `47916da` is
  `differential-msedge.8wbPWO/`. The desktop brand and navigation group
  formerly refused to shrink, while labels could not wrap. The group now
  wraps whole controls from 960 CSS px upward when it cannot fit. At wider
  sizes it remains one row. DOM order, labels, focus targets, breakpoint
  and minimum 44 CSS px targets are unchanged. The original workspace
  containment assertion remains; the scoped journey now also captures
  exact 959/960/1440 header geometry, names, focus and a screenshot at 960.
  In both channels, the 960 header reports `clientWidth=scrollWidth=960`,
  the rightmost control ends at `944`, and the Boards trigger remains
  focused. The measured header is 113 px high there. At 1440 it remains
  one control row; below 960 the narrow controls are unchanged.
- **Loopback:** The pre-edit test in `repeat-msedge.ovaznc/` mounted the
  actual thread, then received 200s for an unapproved JSON query and script
  query, opaque redirects for wrong Search POST targets/body, and a 200
  for an unapproved document and unapproved redirect. The PATCH control
  already returned 404. In the fixed `FIXTURE134.refuse`, all seven probes
  return 404, with no synthetic payload, extra application read, or 302.
  The mounted thread retains its visible accessible heading. Status,
  method, exact URL/query, destination, body and Location are kept in the
  ledger. Positive loopback journeys separately prove allowed documents,
  scripts, reads, literal Search POST and real 302 hops still work. The
  allowlist is authored ahead of dispatch, not populated from requests
  under test. The earlier setup-only red `repeat-msedge.Gp5frH/` is not the
  boundary reproduction.

## Seven production gates

| Gate                                         | Candidate journeys and observations                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1. Responsive destinations                   | `NAV127.phone`, `.directory`, `.direct`, `.desktop` and `.edges` exercise labelled phone destinations, six real More actions and actual Threads behavior after deep reading, retained Boards/Threads, a missing-Board empty state, keyboard access from a deeply scrolled desktop Board, focus return across 959/960, and bottom-bar/composer containment. `IM66.appearance-*` exercises the enlarged localized transition; `UI91.dark-forced` checks keyboard outlines and bounded menus with shadow loss.                                                                                                                                                                                                                                                                                      |
| 2. Task ownership, exact targets and return  | `CANVAS128.*` gives Directory, Search, Saved, Notices, Drafts and Messages the main canvas; exact result/Notice targets and optional draft/Peer detail follow deliberate activation. Search return restores the selected result, independently scrolled Board row, exact Reader Post and retained writing. `J124.combined` covers actual Back/Forward and on-screen return, exact Posts, independent positions and no replay. Both cold loopback cases use real 302, cold `back_forward` and late images: Post `4312` regains focus after Forward, with either restored anchor or preserved wheel intent. The document-cache case verifies same-document identity after Back/Forward. Direct Thread does not preload a Board. The older Notice-list raw-offset deviation below remains separate. |
| 3. Board/Reader controls                     | `CONTROLS129.board-*`, `.reader-*`, `.row-*` and `.direct` measure sticky Board/Reader controls after scrolling and distinct title, Latest and metadata targets. Filter/Page Cancel and menu opening dispatch nothing; explicit Apply, Go and Refresh dispatch only their targets. Qualified Latest never invents a total or escapes an author range.                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| 4. Exact Post Reply                          | `POST130.double-click`, `.right-click`, `.keyboard`, `.touch` and `.native-content` exercise the same exact Post, keyboard/touch reachability, native text selection and interactive content, and no submit on preparation. Removal/retargeting keeps source/options/attachment intent; normal Thread activation remains navigation. `UX104.destination-*` independently exercises exact native permalink remount against the strict loopback fixture.                                                                                                                                                                                                                                                                                                                                           |
| 5. Reader activity and consequences          | `READER131.desktop` keeps Reader title/selected Post rectangles unchanged during delayed Refresh, on completion and restored history; keyboard Details and return are visible. Narrow cases exercise a non-overlapping temporary status row and collapsed quiet state with long CJK/Latin and locale/appearance combinations. `READER131.consequences` checks refusal, cooldown and deliberate Reveal. Strict `UX111.sending`, `.unknown` and `UX61.conflict-disclosure` check pending, the explicit next action after loss, and conflict with no publication. Search's credit disclosure, and Notices/Peer read boundaries are observed in `CANVAS128`. The strict default timer waits 120 actual seconds without polling; older active cadence/cooldown are separate timer adjuncts.           |
| 6. Public/private writing and ordinary Reply | `CANVAS132.new-*`, `.draft-*`, `.edit` and `DOCK133.compose-*`/`.history` verify usable public fields/editor/Review at phone/tablet, exact Park/return across reduced and panned viewports, and a single retained editor and explicit safeguards for the selected Peer. `J77.private-send` independently checks one approved POST from account 7 to Peer 9 and exact readback; `.private-composition` exercises synthetic IME, Enter and repeating modifier guards without a send. Strict `J4.reply-send-*` checks one explicit Send with exact ordinary/addressed body and stored receipt. Strict `UX112.owner-toolbar-shortcut-*` checks plain/Shift Enter, Ctrl/Meta Enter, composition and repeated-key guards in Source and Visual.                                                         |
| 7. Replay and scope                          | Immutable candidate, before/after evidence, matched channel selections, package/ledger checks and rendered Prototype A comparisons document the production observations without substituting the prototype or installed smoke for a production pass.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |

The matrix samples 390, 768, 959/960 and 1440 CSS px plus neighboring stress
widths. It includes keyboard-only, pointer and touch emulation; reduced
height and panned visual viewport; long CJK/Latin titles; 150% text;
Light, Dark and forced colors; and English, `zh-CN` and `zh-TW` controls.
It does not claim a full cross-product of settings or locales.

In both browsers, cold Forward restored the focused Post `4312` at
565.140625 CSS px from 564.84375 before leaving (0.296875 px drift) after
the exact two loopback media targets loaded again. `READER131.desktop`
kept Post `101` at `y=234.46875` across its sampled states. At 768, with a
376 px panned visual viewport, public draft fields retain 113.515625 px
visible height and Review ends at `y=391`. At 390 with a 400 px visual
viewport, private Review ends at `y=339.484375`, before destinations at
`y=346.625`.

## Rendered Prototype A

The separately captured `prototype-a-msedge/` is the selected
`6be2a06ae3f913b2b5edb07c54045967ae799613` render. Its manifest preserves
Edge identity, exact screenshot digests and boundary observations. Only
`A-*` is the comparison, not the other variants. Under shell escalation,
`/bin/bash "$root/handoff/replay-134-prototype.sh"` repeats the capture.

| Rendered reference                                                                  | Comparison with actual candidate                                                                                                                                                                                                                                                                                        |
| ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `A-board-phone.png`, `A-board-tablet.png`, `A-board-desktop.png`                    | Actual phone keeps the four labelled destinations and a real More dialog; actual desktop keeps Boards/results/Reader and adds a reachable Main destinations opener. It omits the demo's Saved hint and variant switcher. The 960/150% artifact shows the extra wrapped header row rather than clipping the native link. |
| `A-messages-desktop.png`, `A-messages-phone.png`                                    | Selected Peer, conversation and related editor align structurally. The actual app does not preselect the demo Peer or read on entry; it names the effect and preserves Review.                                                                                                                                          |
| `A-post-menu-desktop.png`, `A-progress-details-desktop.png`, `A-progress-phone.png` | Actual shared Post actions, target strip and Reader-local activity match the ownership, not the demo actions. Post identity, interaction, focus and visibility come from the actual app receipts.                                                                                                                       |
| `A-new-thread-phone.png`, `A-new-thread-tablet.png`                                 | Actual destination/Park above and fields/editor/bottom Review follow the reference. Actual options and attachments remain bound to the forum, rather than copying demo defaults.                                                                                                                                        |

## Historical and adjunct results

The earlier initial-candidate matrix packages `matrix-msedge.a48TiZ/` and
`matrix-chrome.sMnzlK/` were each **458 passed, 16 failed, 3 timed out, 2
skipped**. Do not add those results to the new candidate's counts.

- Eleven narrow `UI92` cases assert the former safe-bottom owner.
  `UX112.simple-menu-{preview,check,retarget}` assert only one menu item
  even though the earlier candidate includes Return to reading.
  `UI91.quote-review`, `.controls` and `.boundaries` use obsolete Reply
  paths/selectors; `.category-retention` expects the old `Source filter`
  link. These are distinct from the real inherited
  `UI91.selected-thread` palette difference (green `rgb(235, 245, 232)`
  instead of black). See `differential-msedge.8wbPWO/` and the prior
  `handoff/` manifest verification; `UI91.dark-forced` is a different,
  strict included scope.
- The exploratory loopback lane preserves five `IM66.redirect-*` failures
  before the old hidden Complete source fill reaches the redirect (already
  reproduced by #124/#130). `J10.notices-target-delayed-image` and
  `.notices-return-remount` fail their raw list-position assertions by
  36 CSS px (669 → 705 in the first). Both reproduce on the older frozen
  candidate in `notices-old-msedge.SuSF3P/` and were documented by #124 in
  `evidence/runs/navigation-124/inherited-draft-and-notices/`. These are
  real inherited deviations, not cancelled assertions or successful raw
  scroll restoration. The modern core exercises exact Notice destination
  and passive navigation separately; the endpoint and focus observations
  do not erase either old failure.
- `UX104.legacy`/`.legacy-exact` were skipped in the first broad matrix;
  they require a separate earlier executable and are not a new-candidate
  result. No old menu, inset, palette or Reply expectation was changed
  to make an exploratory result pass.

## #134 acceptance

- [x] One immutable candidate in both real channels using the complete app,
      exact author-defined core HTTP boundaries, real local 302, and a
      rendered Prototype A comparison.
- [x] Seven mapped production gates in their agreed scoped journeys, with
      exact destinations, real Back/Forward, measured focus/anchor/geometry,
      writing continuity and deliberate effects; inherited exceptions are
      preserved separately and are not characterized as passing.
- [x] Representative widths, inputs, reduced height, long mixed-script
      titles, enlarged text, Light/Dark/forced colors and three locales.
- [x] Verifiable commands, source and candidate identity, both browser
      channels, screenshots, accessibility names/focus, geometry and exact
      HTTP ledgers; package integrity and historical dispositions verified.
- [x] Separate coordinator-owned installed smoke receipts scoped by digest;
      the affected installed workflow, physical IME, AT and release
      qualification are not claimed.

## Installed and physical scope

The coordinator-owned receipt `installed-smoke/receipt.md` applies **only**
to the original **2,605,131-byte** executable in `candidate/`, not the
new digest. Its manifest and identity were verified for that earlier
candidate. Official Editors MCP read back every byte of the exact-named
script in the coordinator's Edge and Chrome test profiles. The reported smoke
covered passive Messages/Back, keyboard focus return, 44 CSS px controls,
desktop widths 1189×587 and 1027×480, and both browsers at 768×700 including
six More choices and a public Board New thread affordance. Both managers
reported BETA; Chrome was restored to disabled after the smoke. No live
private read, Search or submission occurred; no complete installed HTTP
ledger was taken. No named profile was opened or changed for this
continuation.

The separate coordinator-owned `installed-fixed` receipt covers only the
corrected #134 digest `d6c96516372e48916e7d951e411ea2bd73f5e88cb3653aa240019f62cd9e6060`.
It records byte readback in both managers and bounded 960/768 CSS px
checks for navigation, focus return and passive Messages/Back. It is not
an affected-workflow qualification or evidence for the later #126 review-fixes
bytes. Under ADR0002, the affected full installed workflow in Edge and
Chrome remains **open** on the review candidate; the synthetic follow-up
does not replace it. This development report is not a tagged release.

No native IME, physical device or OS keyboard/cutout test, screen reader
speech/AT, Windows #39, actual manager update #47 or release qualification
was performed. DOM accessibility names, focus and emulated composition
prove only the stated synthetic observations.

## Trade-offs

- Wrap whole controls rather than hide/clip labels, shrink touch targets,
  alter the 959/960 breakpoint, or reorder controls. The stressed desktop
  header gains one row and temporarily leaves less height for reading;
  ample-width rows stay unchanged.
- Use exact method/target/destination/body allowlists rather than patterns
  or dynamically learned traffic. Adding an authored fixture endpoint
  costs an explicit entry; browser-followed redirects and reloads still
  work without mocking storage or Back/Forward.
- Retain the loopback server for real HTTP 302; use offline routing for the
  scoped suites that do not need an HTTP remount. The late-image test seam
  can hold exact payloads but is not a native network or device performance
  measurement.
- Reuse established journeys and tighten their boundaries, keeping older
  experiments separate. Broad exploratory trends remain visible, but do
  not expand the passing core or waive a regression in its intended scope.
- Use one pinned candidate with a separate archived red and baseline,
  rather than repeatedly rebuilding to compare behavior. Capturing the
  pre-commit source manifest plus production patch costs extra bookkeeping.
- Sample representative inputs and compare rendered structure, not
  screenshot pixels or every device/settings cross-product. The unchanged
  selected prototype is a reference, never a production oracle.
- Keep real timer waits in a separate lane with lower startup parallelism
  when necessary. Time and platform scheduling are real; keep failure
  receipts rather than silently retrying or calling a timed-out case green.
- Keep binary, screenshots and manifests in exact local packages instead
  of Git. Replay docs stay small, but handoff depends on retaining those
  exact packages and the pinned toolchain.
- Leave named-profile, live effects, native IME and AT outside this
  verification. This protects real accounts but requires distinct host
  observations on the new digest.
