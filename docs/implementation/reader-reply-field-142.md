# Reader reply field (#142)

## Observations

- The Thread read issued zero reply-form requests. One ordinary activation focused the visual editor and fetched one ordinary form. Post Reply focused the same writing session, fetched the exact `reppost=4201` form, and linked to the qualified native Post. Repeating Post Reply for the same target focused the editor without another form GET.
- At 390 × 844, the full-width entry and the parked field shared the same bounds. The addressed field kept Post 4201 legible beside the abbreviated name and exposed the complete author and Post in its accessible description. Expanding, compacting and switching editor modes retained protected BBCode, a changed Category, an unchecked Signature and selected file intent. Parking and reopening left the form and publication request counts unchanged.
- The compact visual editor grew from 44 to 140 CSS pixels after text wrapped. The visible addressed Post still fit above the field. Both modes painted a complete inset focus outline in compact and expanded forced-colors captures. Expanded Send followed the editor vertically. The keyboard-height regressions exercised the 300px panned and 240px extremely short viewports.
- Category appeared under Reply tools → Current form options only when the form supplied it. The absent case omitted `typeid`. The defaulted form sent `typeid=6` as supplied. The required form focused the empty Category inside the open options with zero POSTs. Choosing `3` and explicitly sending then produced one POST. Each addressed send used `reppost=4201` and `reppid=4201` and passed independent synthetic stored-source readback.
- Plain Enter inserted a newline. Click Send and Ctrl/Meta+Enter exercised the two editors. The existing CDP composition journeys verified that composing and confirming text caused no send. Narrow New thread and Edit retained their full canvas and effect-free Park & return.

## Replay

Use Node `24.22.0`, npm `11.21.1`, Playwright `1.64.1` and the lockfile. The browser contexts are offline, with authored fixture responses for the built userscript. No live forum request or mutation is needed.

With a populated local cache, use `npm ci --offline --cache "$NPM_CACHE"` in place of `npm ci`. Set `NPM_CACHE` to the cache directory you want to use.

```sh
npm ci
npm run build
shasum -a 256 dist/tsdm-ui.user.js
npm run typecheck
npm run lint
npm run format:check
for channel in msedge chrome; do
  TSDM_E2E_CHANNEL="$channel" npm run test:e2e -- \
    reader-reply-field.spec.ts reply-layout.spec.ts post-actions.spec.ts \
    explicit-replies.spec.ts public-writing-canvas.spec.ts visual-viewport.spec.ts \
    browser-edges.spec.ts safe-area-edges.spec.ts native-keyboard.spec.ts \
    --grep-invert restored-short-history
done
```

The compatibility replay uses historical userscripts built at `0cf6b82`, `c6cf001`, and `63aeb14`. Use the pinned tools and lockfile at each revision. Compare the resulting hashes with their implementation ledgers, then set the variables below to the userscripts in your chosen checkouts.

```sh
export TSDM_UI_107_BASELINE="${BASELINE_107_CHECKOUT:?select the checkout for 0cf6b82}/dist/tsdm-ui.user.js"
export TSDM_UI_108_BASELINE="${BASELINE_108_CHECKOUT:?select the checkout for c6cf001}/dist/tsdm-ui.user.js"
export TSDM_UI_111_BASELINE="${BASELINE_111_CHECKOUT:?select the checkout for 63aeb14}/dist/tsdm-ui.user.js"
cases='UX111\.|UX109\.(choose|downgrade|unsettled)|UX108\.(actual107-upgrade|old107-refusal|attachment-proof|repair-conflict)|UX106\.(switch|reload|pending-ack|attachments)|UX107\.(preflight-conflict|conflict-during-preparation|file-capability)|J4\.reply-(preservation|prior-drift|native-supplement)|J4\.edit-(preservation|reload|reply-source)|J4\.preparation-native-refusal'
for channel in msedge chrome; do
  TSDM_E2E_CHANNEL="$channel" npm run test:e2e -- \
    pending-replies.spec.ts conflicting-replies.spec.ts shared-replies.spec.ts \
    retained-replies.spec.ts replies.spec.ts new-thread.spec.ts edit-post.spec.ts \
    --grep "$cases"
done
```

The evidence bundle includes channel receipts, synthetic request ledgers, geometry, screenshots and file hashes. Verify the unpacked bundle with `npm run evidence:verify -- <directory>`.

The first focus and growth replay ran against `09bd96d` before changing production code. The baseline left the editor inactive after retargeting and clipped 69.89 CSS pixels of an already-visible Post after growth. The next pre-change replay exposed the narrow entry, displaced parked button, beside-text Send, missing inset outlines and Category outside the options group. The first Category fixture needed a stored Category in its separate Edit readback. The archived original receipts retain that fixture failure alongside the UI failures. The follow-up source-wrap check found clipping with tools open and drove the dock reflow fix.

The final core matrix passed 126 cases in Edge and 126 in Chrome. The final userscript SHA-256 is `185a21fc160886a09fd19af1d048f6a6318309ee684a2f712300961e5427832f`. The publication and recovery matrix passed 79 of 80 checks in each browser. The historical #107 upgrade journey timed out on both the final candidate and `09bd96d` with the same hash-matched historical userscript. It excludes `UI92.restored-short-history`, which waits for the former Reader activity details control and reproduced on `09bd96d`. The earlier exploratory matrix included legacy review, account-transition and storage timing cases. The bundle preserves those logs, the earlier candidate hash, and the baseline comparisons. The two small-viewport failures introduced during development passed on the final candidate.

## Trade-offs

- The Reader uses the same full-width visual field for entry and Park, with a button before editing and one live editor session after activation. Opening keeps native form latency on the deliberate action. Returning directly to parked work reuses the active session and its selected files.
- The target and parked field reserve visible space for the Post number. A long author may be abbreviated visually while full text remains accessible. The active target keeps the qualified native link and the existing excerpt and quote actions.
- One size observer compensates only when a shrinking Reader would clip a previously visible addressed Post that fits. The other scrolls the focused field within its own dock when the complete field fits. Tall Posts and very short viewports still require reading or editor scrolling. The scroll adjustments leave the current focus and selection in place.
- Expanded Send takes a row below the text and gains its text label on phones. That row uses vertical space. At keyboard height, the compact toolbar scrolls within the available visual viewport and the expanded writer scrolls its contents to reach commands.
- Category shares the native options disclosure and validation focus with the other reply controls. The normal placement adds one tools action to inspect a valid choice. A required failure opens the disclosure automatically. The forum client remains responsible for fresh form compatibility, authorized submission, and evidence of the outcome.
- Park collapses the presentation and closes transient tools, options and preview. Returning starts in the compact presentation, preserving the editor mode and authored writing context. Park is offered for a retained local reply as soon as the existing draft eligibility permits it.
- The replay uses synthetic native responses and CDP composition and viewport controls. It exercises the actual userscript and browser storage with no member-side effects. Installed profile qualification is part of the parent integration.
