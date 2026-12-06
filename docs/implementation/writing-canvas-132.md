# Give narrow public non-reply writing a full canvas — #132

## Pre-edit failure inventory

- Starting New thread at 390 or 768 CSS px can leave the real editor
  below a Reader placeholder or beside Thread results. Resuming a Forum
  draft can leave its task list beside the same constrained editor.
- The destination identity, title and category do not share a dedicated
  heading and fields area. The legacy dock can scroll as a whole or clip
  its inner fields; saved-draft Review is itself inside those fields.
- At 150% text, a shorter visual viewport and asymmetric safe insets
  compound the dock and browsing-bar reserves. Check actual rectangles,
  scrolling, viewport pan, focus and keyboard activation.
- The icon-only minimize affordance is not the explicit Park &
  return heading action. Verify focus on the retained-writing return
  control and restoration of the exact editor, source, category, options
  and attachment intent; parking and returning must cause no forum effect.
- Guard against widening this presentation to ordinary or addressed Reply
  or to private writing. Recheck single Send, keyboard/IME behavior,
  account and file safeguards, review, and the existing responsive edge
  and history paths without altering their underlying contracts.

The agreed seam is the built userscript in isolated Edge, substituting only
external forum HTTP. Observations use rendered controls, focus, browser
geometry and a fail-closed request ledger. Chrome is deferred to #134;
installed, live, physical keyboard and assistive-technology checks are not
part of this run.

## Replay

From the #132 worktree, install the locked dependencies and build. Launch
Edge with shell escalation on this machine:

```sh
export PATH=/Users/benson/Documents/code/tsdm-ui/evidence/runs/38-edge-20261101/toolchain/node_modules/.bin:$PATH
npm ci --offline --no-audit --no-fund --logs-dir="$PWD/.npm-logs"
npm run build
TSDM_E2E_CHANNEL=msedge npm run test:e2e -- tests/e2e/public-writing-canvas.spec.ts
npm run evidence:verify -- evidence/runs/<run-directory>
```

To replay the pre-edit failures, use the production tree at `91be034` with
only `tests/e2e/public-writing-canvas.spec.ts` overlaid from the red
receipt's `synthetic/public-writing-canvas.spec.ts`. The strict fixture
refuses requests outside the sequence explicitly allowed for each action.

The scoped candidate replay is:

```sh
TSDM_E2E_CHANNEL=msedge npm run test:e2e -- \
  tests/e2e/{public-writing-canvas,writing-presentation,new-thread,drafts,safe-area-edges,visual-viewport,reply-layout,replies,private-writing,edit-post,attachment-authoring,task-canvas,post-actions,funded-drafts,draft-attachments,prepared-review}.spec.ts \
  --grep 'CANVAS132|NAV121\.|CANVAS128\.|POST130\.|UI105\.|IM7[234]\.|J124\.recovery-notice-insets|UX112\.|UX57\.fields|J4\.(publish-current|reply-send-|edit-preservation|integrated-rich-upload-)|J5\.edit-reload|J11\.(publish-between|session-before-prepare|edit-session-change)|J8\.(pending-progress|reselection|upload-account-race|draft-upload-boundary|draft-upload-lifecycle)|J6\.(resume-draft|session-change)|#123 Drafts|J7\.integrated-direct-rich-upload|J6\.J7\.funded-draft-(lifecycle|later-settings)|J77\.private-composition|UX60\.' \
  --grep-invert 'UX60\.body-(reply|addressed)-visual' \
  --workers=2 --timeout=20000 --output=test-results/writing-canvas-132-acceptance
```

## Evidence

- The pre-edit red is `evidence/runs/2026-11-28T20-02-51.221Z-msedge-Dqneus`:
  all three journeys reached the real editor and failed its presentation
  assertions, with no refused or unconsumed request. At 768 CSS px the
  New thread writer occupied only 468 px, with a 51 px browsing bar; at
  390 CSS px its clipped heading was above the visible viewport. Saved
  draft Review was inside the scrolling fields. None had a visible
  Park & return control or focused the retained-writing return.
- Exact built scripts are retained in
  `evidence/runs/writing-canvas-132-builds/`. Baseline SHA-256:
  `88295fe49434fb50fb622419f58091efb19a744487bc0e16588298be3ef4224a`;
  candidate SHA-256:
  `d0afff11aeb9d8d5136262c32183c75b8634b6cf19e77491920f92308ce7eb3d`.
- The final verified Edge `158.0.4370.45` receipt is
  `evidence/runs/2026-11-28T20-14-36.487Z-msedge-Ljp8BQ` (134/134).
  Five strict journeys cover initial New thread, exact Forum draft and
  owned-Post Edit, Park and return, focus and single-editor identity,
  959/960 reflow, attachment refusal, and prepared Review. Across the
  strict journeys every one of 37 requests (including bootstrap and
  explicitly permitted reads) matched the allowlist; there was no
  request on Park or return and no save, upload or publication.
- At 150% text with 390 px Dark and 768 px forced colors, the simulated
  visual viewport was 376 px high, panned to `y=43`. With 24/29/22/37 px
  safe insets (top/right/bottom/left), fields retained 104.64/113.52 px
  respectively and the Review button ended at `y=391` on both. Focusing
  the previously scrolled-away Title brought it entirely into the fields
  without moving the fixed heading or Review. The receipt contains
  the measured rectangles, focus observations, accessibility snapshots,
  screenshots and exact ledgers.
- Build, typecheck, zero-warning lint, changed-file Prettier and diff
  whitespace checks passed. The Post editor, workspace writing and
  recovery, forum client and host source files are unchanged.

### Baseline deviations

An exploratory 702-case pass (`evidence/runs/2026-11-28T20-07-38.532Z-msedge-Xz7KN6`)
passed 687 cases before the affected fixtures caught up with Park.
The updated rich, funded, safe-area, Drafts and editor-field journeys
replay the changed public UI. The unknown-account New thread case also
passed on repeat, including in the scoped regression.

Five legacy deviations reproduced from `git archive 91be034` with the
identical baseline userscript hash: `J6.pending-refresh` and both
`J8.repair-account-edit` cases wait for missing legacy status copy;
`UX60.body-reply-visual` and `UX60.body-addressed-visual` look for the
old Visual editor button name. Their verified receipts under
`evidence/runs/writing-canvas-132-builds/baseline-tree/evidence/runs/` are
`2026-11-28T20-10-43.080Z-msedge-fBPucQ`,
`2026-11-28T20-13-14.093Z-msedge-4BQttc`, and
`2026-11-28T20-14-18.606Z-msedge-EIDAJp`. None was altered to make this
ticket pass.

## Acceptance

- [x] Initial and resumed 390/768 public writing shows the exact destination and Park in the heading, supported fields, the complete editor and a visible Review action.
- [x] Enlarged text, safe insets and a reduced and panned viewport keep heading, fields and Review usable without stacking destination controls.
- [x] Park and return retain the exact destination, local source, options and attachment intent without saving a Forum draft or publishing; safeguards and separate Review are exercised.
- [x] Ordinary Reply still docks, sends once and keeps newline, modifier and composition behavior. No new storage, navigation or publication contract; private dock is #133.
- [x] Pre-edit Edge reds and the final green candidate are replayable and verified with exact request, geometry and focus evidence. Chrome is reserved for #134.

## Trade-offs

- Give the canvas only to visible New thread (including its qualified
  red-packet forms), Forum draft and Edit Post writing below the existing
  960 px boundary. This makes the width transition predictable rather than
  guessing from remaining column space; desktop stays in its existing
  presentation, and neither ordinary Reply nor private writing adopts
  the canvas.
- Hide reference reading and browsing controls without remounting the
  shared editor or inventing a writing route. This gives up simultaneous
  browsing and Settings while composing on narrow screens. Park explicitly
  returns to those controls; the existing guarded Thread-change review
  still applies to non-reply writing. Older appearance and task journeys
  now exercise that public path rather than the removed narrow controls.
- Keep destination and Park at the top, Review at the bottom and the
  complete form and prepared review in one bounded scrolling area. The
  header and actions cost some field height, and the editor still owns
  its normal internal text scrolling. The layout puts the full mixed-script
  heading across the phone width, uses scalable compact metadata, and
  shows `Review` visually with its operation-specific accessible name so
  a wrapping button cannot consume another line of field space.
- Reuse the layout's visual viewport and safe-area ownership. The single
  top reserve also protects global notices; the writing action area takes
  the bottom reserve in place of the destination bar. At reduced height
  later fields and the details of a consequential state may require
  scrolling rather than displacing Review or covering another control.
- Park uses the existing composition-aware hide/show cycle and focuses
  Return to writing, not the original entry action. Resuming focuses the
  same active editor; a ready Review takes focus only if the writer has
  not moved it to another control. This makes the existing inline review
  discoverable without moving it into a separate modal or creating a
  new authorization. Confirmation still requires its separate action.
- A strict synthetic edge makes incidental effects observable, but the
  ordered fixture needs an explicit entry for each legitimate form or
  draft read. Broader fixtures cover actual synthetic save, publish and
  single-Send behavior without requiring writes in the strict canvas
  journeys. Chrome is deferred to #134, and synthetic keyboard,
  viewport and accessibility-tree evidence is not physical keyboard,
  IME, assistive-technology, installed-host or live qualification.
- Keep screenshots, receipts and executable copies out of Git. This keeps
  the commit small; readback relies on retaining the run directories or
  replaying the documented fixtures.

All decisions are reversible layout or evidence choices. No new storage,
route, operation or authority contract was chosen, and no costly-to-reverse
decision required a BDFL consultation.
