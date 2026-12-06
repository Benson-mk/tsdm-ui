# Dock private writing to the selected Peer — #133

## Pre-edit failure inventory

- Passive Messages entry, Peer list, and direct URLs before their deliberate
  read must not expose or select a recipient-bound composer. A chosen Peer
  needs one named header, one message stream and one dock entry, including
  when another Peer has retained writing. Selecting a Peer is not composing.
- Passive history boundaries, check settings and last-check time compete with
  the Peer heading and message stream. Disclose them on demand without hiding
  the manual controls, their read effects, arrivals or actionable failures.
  Opening or closing Details must not load, check or reveal anything.
- The private editor's identity, repeated destination copy and ancillary
  information can push the text field out of the visible dock. At narrow
  widths and keyboard-reduced height verify usable stream, editor and Review
  rectangles against the existing safe-area and destination reservations.
- The current editor can reach prepared Review without giving keyboard users
  a predictable focus target. Verify entry, Review, cancellation and returning
  to the same editor. Plain Enter and composing/repeated modifier presses
  must not prepare or publish; a qualified modifier press only reviews.
- Guard the existing retention and publication boundaries: a stale Peer,
  changed member, unsupported attachment/formatting, mismatched form, unchecked
  outcome or retained source must never become a different recipient or an
  unchecked Send. Reuse the private writing, history, updates and task-canvas
  journeys, including original-attempt recovery and explicit arrival reveal.

The agreed seam is the built userscript, real workspace and browser, with
only forum HTTP substituted. Strict journeys refuse other requests and
record exact URLs, bodies, recipient labels, focus, geometry and screenshots.
Chrome, installed-host and live effects are outside this slice.

## Replay

Run from the #133 worktree. On the development machine, launch Edge with
shell escalation:

```sh
export PATH=/Users/benson/Documents/code/tsdm-ui/evidence/runs/38-edge-20261101/toolchain/node_modules/.bin:$PATH
npm ci --offline --no-audit --no-fund --logs-dir=/private/tmp/tsdm-ui-126-ticket-133/.npm-logs
npm run build
TSDM_E2E_CHANNEL=msedge npm run test:e2e -- \
  tests/e2e/{private-writing,private-history,private-updates,messages,task-canvas,public-writing-canvas,safe-area-edges,visual-viewport}.spec.ts \
  --grep-invert 'J75.messages-three-regions|J76.private-local-target-list|J78.private-(public-isolation|outer-return|real-timer|real-cooldown)' \
  --fully-parallel --workers=2 --timeout=22000 --retries=1 --output=test-results/private-dock-133-final
TSDM_E2E_CHANNEL=msedge npm run test:e2e -- tests/e2e/private-updates.spec.ts \
  --grep 'J78.private-real-(timer|cooldown)' --fully-parallel --workers=2
npm run evidence:verify -- evidence/runs/<run-directory>
```

For the pre-edit red, overlay only `tests/e2e/private-writing.spec.ts` from
the red receipt's `synthetic/private-writing.spec.ts` on `7f761f8`. Build
and run `TSDM_E2E_CHANNEL=msedge npm run test:e2e -- tests/e2e/private-writing.spec.ts --grep DOCK133 --timeout=22000`.

## Evidence

- Edge `158.0.4370.45` reproduced four product failures before any UI
  edit in `evidence/runs/2026-11-28T20-21-16.839Z-msedge-FUpwla`.
  The narrow entry was clipped, narrow Review extended below the
  destination bar, and prepared Review and resume did not own focus.
  Passive completeness and the check timestamp had no disclosure.
  All 20 planned requests were consumed with zero refused requests.
- The exact-geometry and one-Send replay is
  `evidence/runs/2026-11-28T20-34-07.898Z-msedge-NDqRMp` (5/5).
  All 20 strict exchanges matched and none published. The independent
  guarded-Send case observed one synthetic POST after explicit approval,
  with `topmuid=9`, exact CRLF-normalized submitted text, owning account
  `7`, and an independent same-recipient readback. The synthetic form
  token was absent from browser recovery. A check failure was injected
  at the forum edge.
- At 150% text and a 400 px visual viewport panned to `y=43`, the
  390 px Dark and 768 px forced-colors runs retained a 48 px message
  viewport. Review ended at `y=339.48/343.48`, above destinations at
  `y=346.63/367.31`; the scrolled confirmation ended at `y=340.22/352.94`
  and was not activated. The 1440 px case retained 329.41 px for history
  and a fully visible editor and Review. The receipt includes focused
  editor, prepared review, resumed same editor, accessibility, and
  geometry observations and screenshots.
- The two real-time cases passed against the identical candidate in
  `evidence/runs/2026-11-28T20-29-20.205Z-msedge-WfnA64`: the full
  120-second modal pause/resume and the actual cooldown before deliberate
  retry. That exploratory receipt also preserves a desktop test-input
  failure: the bare End key scrolled the ancestor rather than positioning
  the already-ending textarea caret. Removing that unrelated keystroke
  restored full visibility in the strict replay without changing the
  userscript digest.
- The scoped regression in
  `evidence/runs/2026-11-28T20-34-28.001Z-msedge-neG3o6` completed all
  142 cases, including `DESIGN.private-entry`, J76/J77/J78, F79 and the
  task-canvas and viewport suites. One ordinary-Reply viewport continuity
  case lost a Board scroll offset on its first attempt and passed on
  retry. An earlier run's Edge context-creation timeout occurred before
  mounting the app; the same native-Peer journey passed in the final run.
- Exact scripts are retained in `evidence/runs/private-dock-133-builds/`.
  Baseline SHA-256:
  `d0afff11aeb9d8d5136262c32183c75b8634b6cf19e77491920f92308ce7eb3d`.
  Candidate SHA-256:
  `02d42a7a739abc273d4a31f27a98947abdfe1d35f75770dc309b6040322f7ff9`.

## Acceptance

- [x] Passive Messages and the Peer list do not select a recipient; deliberately choosing a Peer shows the named header, stream, and matching dock.
- [x] Details discloses passive history without hiding deliberate loads, read effects, refresh failures or arrival reveal; opening Details does not perform a forum request.
- [x] The same composer keeps its exact target and account; switching or returning retains existing safeguards and recovery. Private Review still precedes separate approval.
- [x] Enter, modifiers and composition keep their existing semantics; focus is visible, and the dock, Review and confirmation are reachable at representative narrow and desktop layouts.
- [x] The pre-edit inventory, four genuine product-red E2Es, exact and scoped green Edge receipts, and build, typecheck, lint and scoped format checks are retained or replayable.

## Baseline deviations

- The broad exploratory run exercised legacy expectations in addition to
  #133. Six older cases are excluded from the focused replay: the Messages
  three-region expectation, private local targets inside the now-hidden
  Board Directory reader, and four older public/private Back cases that
  expect a public Post two Back steps away. They also fail on the archived
  `7f761f8` userscript and original fixtures; see the baseline receipts under
  `evidence/runs/private-dock-133-builds/baseline-tree/evidence/runs/`
  (`2026-11-28T20-27-23.212Z-msedge-JOWPD4`,
  `2026-11-28T20-29-38.239Z-msedge-PRTRLY`). These expectations were not
  changed to qualify #133.
- `J76.private-browse-list` formerly looked for the retained private Reader
  immediately after clicking All boards, before the Directory response could
  take ownership. It now waits for the #128 Boards canvas and asserts that
  Back restores the exact private Reader and Peer selection without rereading.

## Trade-offs

- Bind the dock to the selected conversation's exact Peer ID, recipient URL
  and owning account, not just a display name. A retained writer elsewhere
  remains clearly separate and can require explicit replacement rather than
  offering simultaneous private editors.
- Expansion keeps the same editor alongside Private history rather than
  switching to a desktop aside, trading some stream height for continuity.
- Closed Details saves reading space but adds an activation for history
  boundaries, the existing automatic-check opt-in and the last-success time.
  Open Details consumes bounded local space. Refresh uses a named icon and
  a visible effect description so it fits beside the title without hiding
  deliberate earlier/later loads, arrival reveal, retry and failures.
- Busy Refresh uses the existing button and a live status rather than
  adding a row that changes the 64-pixel follow threshold. A persistent
  failure or enabled/paused check policy can still take extra header space.
- On narrow screens, Review sits beside the textarea while typing, trading
  some text width for vertical room without removing the destinations.
  Prepared Review scrolls in the same dock and replaces the redundant
  preparation action while ready; at reduced height, inspecting all source
  and the separate confirmation action requires scrolling.
- Focus goes to the prepared review rather than directly to Send, unless the
  writer has already moved focus elsewhere. This takes another keyboard
  step before any confirmation, and cancelling or resuming returns to the
  same editor without another approval or network request.
- Reuse full-app Edge fixtures and record a strict ordered request transcript
  for the new journeys. The allowlist makes unintended effects visible but
  requires explicit fixture entries for legitimate reads. Synthetic keyboard,
  appearance and inset observations do not substitute for installed host,
  physical IME, device cutouts, assistive technology, or live forum behavior;
  Chrome is reserved for #134.
- Keep executable builds and browser receipts outside Git to avoid adding
  large generated files. Readback depends on retaining the evidence
  directories or replaying the authored fixture.

The layout and focus choices are reversible. No change to storage, route,
forum-client, host, or publication authority required a BDFL review.
