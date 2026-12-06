# Board index and retained Thread position (#137)

The Board index fills the space beside the Boards directory at desktop width and the entire workspace width when that directory is closed. Wide rows show the Thread title beside the latest author, time, and reply count. Opening a Thread docks the list at 300 CSS pixels at the reference desktop size. Returning preserves the first readable Thread and its offset below the sticky Board header. Phone layouts keep one destination visible at a time.

## Replay

These runs execute the built production userscript in isolated Playwright contexts as a fixture member. The cases substitute deterministic forum HTTP responses. The same candidate is used in Edge and Chrome. Installed profile verification belongs to the parent integration.

Use Node `24.22.0`, npm `11.21.1`, Playwright from the lockfile, and installed Edge and Chrome browser channels. Run the following commands from the checkout.

```sh
npm ci
npm run build
shasum -a 256 dist/tsdm-ui.user.js
for channel in msedge chrome; do
  TSDM_E2E_CHANNEL="$channel" npm run test:e2e -- \
    tests/e2e/stable-board-browsing.spec.ts \
    tests/e2e/latest-reply.spec.ts \
    tests/e2e/refined-navigation.spec.ts \
    tests/e2e/browser-edges.spec.ts \
    tests/e2e/compact-board-controls.spec.ts \
    tests/e2e/board-checks.spec.ts \
    --grep 'B1\.|D2-D5.details|UI82.browse-first|UI92.browsing-edges|Pane\.icons|UI90.stage-reveal' \
    --timeout=15000
done
```

Set `run_directory` to the directory name printed by the reporter and run `npm run evidence:verify -- "evidence/runs/$run_directory"` to verify every file against the SHA-256 manifest.

For the broader regression set, add `three-region`, `board-reader-controls`, and `safe-area-edges` and replace `--grep` and its pattern with the following filter. This retains the clock-driven checks and excludes the real-time polling cases and the reproduced integration failures below.

```sh
--grep-invert 'real-timer|UI82\.fresh-writing|IM65\.browse|UI92\.matrix-(375|504|589|714|717|734|767|768|779|959):'
```

## Acceptance observations

- At 1280 × 900 the unopened list uses its 1,064 px of available width with the directory docked. The flat row presents all four expected values. Keyboard activation opens the expected Thread, the selected row uses the legacy accent and foreground, and its title shows a focus outline.
- Both pointer and keyboard journeys start below the initial rows. The list narrows to 300 px and changes its scroll coordinate while retaining the same first readable Thread within one CSS pixel. Switching Threads and using Back restore the observed anchors. The Board read count remains one.
- At 390 × 844, Back and Threads pane each return to the same Board row and offset after a change to 130% text size in Settings. Selecting with Enter shows only the Reader. A wider-to-narrower round trip also exercises the existing fallback from a heavily clipped row.
- The first Edge replay against integration commit `a5939f5` failed on the reserved 300 px width and the outside safe-area owner. A second red replay confirmed the empty Reader and 768 px breakpoint differences. Both preceded production edits. The original safe-area case separately reproduced a stale bottom-padding assertion because the destination bar already owned the inset.

The [evidence ledger](board-index-137-evidence.json) records the exact candidate hashes, browser versions, results, fixture requests, measurements, and SHA-256 identities for the screenshots. The full receipts and screenshots are retained under the matching `evidence/runs/` directories. Load those receipts to see the assertion failures and use `evidence:verify` for their full attachment manifests.

To replay the reds, build `a5939f5` with the four red spec snapshots from the corresponding run's `synthetic/` directory. Use the filter listed for that run in the evidence ledger. Each run's manifest covers the test snapshots.

## Wider regression observations

The final regression set passed 119 of 119 in Edge and 119 of 119 in Chrome. The initial 131-case runs passed 116 in Edge and 117 in Chrome. The Edge browser-context timeout passed on replay. The affected row-shadow expectations now check the wide index and the compact list separately. The cross-Board journey now selects a later fixture row so that it still starts below the fold with the denser Board index.

The original integration userscript reproduced ten narrow composer-inset failures at widths from 375 to 959 px in both browsers. It also reproduced the old Threads pane step during full-canvas New Thread writing and a 700 px Reader shift on cross-Board navigation. The same 700 px shift occurred on the #137 build after moving the fixture selection below the fold. The ledger records the failure receipts against their original candidates.

## Trade-offs

- Keep the docked Boards directory as the desktop navigation column and give the rest of the width to discovery. The existing column sizing and Reader controls continue to govern the split once a Thread is selected.
- Switch the row layout at 560 px of Board content width. This keeps title and activity side by side where they fit and retains stacked rows and the same controls at compact pane widths. The existing palette provides selected and focus colors.
- Preserve the live Board row identity and offset through the existing view adapter. The workspace carries that information between in-memory navigation positions while the layout measures and restores it. Existing persisted navigation remains the fallback after a reload.
- A desktop Threads pane activation on an unopened Board leaves the list visible and available for first selection. After selection the existing pane toggle works as before.
- Reuse the existing member fixture journeys, network routing, and evidence reporter. This makes the position, request and focus checks repeatable across browsers. The checked-in ledger is compact and the full synthetic screenshots remain in the replay directories.
