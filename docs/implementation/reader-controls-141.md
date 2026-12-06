# Reader controls and freshness (#141)

## Replay

Use Node `24.22.0`, npm `11.21.1`, Playwright `1.64.1`, and the locked dependencies. The fixtures serve the built userscript in an offline browser context and reject unexpected exchanges. The Soundtrack listening club fixture opens Board 5 and selects Thread 43 before measuring the Reader. The test drives real focus, keyboard activation, scroll, clipboard, and network outcomes.

```sh
export PATH=/private/tmp/tsdm-forum-im-tools-1204/npm-pinned/node_modules/.bin:/private/tmp/tsdm-forum-im-tools-1204/node-v24.22.0-darwin-arm64/bin:$PATH
npm ci --offline --cache /private/tmp/tsdm-forum-im-npm-cache-1204
npm run build
shasum -a 256 dist/tsdm-ui.user.js
for channel in msedge chrome; do
  TSDM_E2E_CHANNEL="$channel" npm run test:e2e -- reader-activity.spec.ts --grep '#141'
done
```

The candidate userscript SHA-256 is `cac18ba2039b12c9a41fc50baa803603b3f198d4d6562c37cfc758dc7912052e`. The [evidence ledger](reader-controls-141-evidence.json) identifies the first failing baseline, the matched final runs, and the open and scrolled screenshot hashes. Run `npm run evidence:verify -- <unpacked-directory>` to verify filenames, byte counts, and SHA-256. Each run also has its own manifest. To replay the first failures, use the built `d3d7227` userscript and the archived `synthetic/reader-activity.spec.ts` from the first failure receipt. That test source preceded the Reader implementation. The second baseline receipt adds the deep-scroll consequence and safe inset assertions. Follow-up fixture refinements use the same signed-in member on both Board and Thread responses so the docked Board list is retained.

For the adjacent regression suites, use the same candidate and pinned tools. Edge includes the real two-minute idle Reader case. Chrome repeats the fixture-driven scenarios. The two opt-in cadence timer cases predate this change. The historical `UI85.character-fallback-*` failures are outside #141. `UX99.mid-scroll-arrival`, a separate Board scroll assertion, failed before the automatic check began in both browsers on the layout candidate and reproduced at the same assertion on `d3d7227`. The evidence contains those runs.

```sh
replay_reader() {
  TSDM_E2E_CHANNEL="$1" npm run test:e2e -- reader-activity.spec.ts \
    board-reader-controls.spec.ts thread-tools.spec.ts page-picker.spec.ts \
    thread-checks.spec.ts safe-area-edges.spec.ts integrated-journey.spec.ts \
    reader-hierarchy.spec.ts --grep-invert "$2" --workers="$3"
}
replay_reader msedge 'character-fallback|UI89\..*real-timer' 3
replay_reader chrome 'character-fallback|real-timer' 2
```

Edge `158.0.4370.61` passed all 124 selected cases. Chrome `158.0.8127.108` passed all 123. Each passed all nine #141 cases and recorded 40 screenshot attachments for those cases. The build, type check, lint, formatting, and diff checks passed.

## Acceptance observations

- At 783 × 872, Soundtrack listening club stays docked and the Board breadcrumb is above Thread 43. The title’s first line and the centers of Page, Refresh, and More were at y=146 px open and y=88 px after scrolling. The three controls measured 67.72 × 44, 44 × 44, and 44 × 44 CSS pixels. Tab follows that order. Page and More return focus on Escape, and Refresh accepts Enter.
- At 768 and 767 CSS pixels the first line and the three controls share the same center both open and scrolled. At 390 × 844 the expanded title gets the full row. The compact title uses a visible ellipsis and keeps its complete accessible name. The measured Post rectangle, scroll offset, and header dimensions match before and after the clipboard confirmation at the end of the Thread.
- At 150% text size, Simplified Chinese and Traditional Chinese retain localized names, tooltips, and picker and menu actions. Forced colors display the full 3px keyboard outline with its 2px offset. The 390px Traditional Chinese case also uses CDP insets of 24px top, 36px left, 30px right, and 20px bottom. Screenshots, accessibility snapshots, and geometry are attached for these scenarios.
- Page exposes the visible page and its qualified total and opens the picker. More discloses the localized check mode, last successful check when available, and a freshness explanation accessible as the menu description. A pending check and restored content stay visible in the Reader. After a successful check, the polite live region announces completion. The visible explanation stays in More.
- Failed checks and staged arrivals remain in view while reading deeply. The captured 429 response shows retained Posts and a disabled Retry during cooldown. Advancing browser time enables Retry, and a qualified retry clears the failure. Arrivals stay staged until explicit reveal. The HTTP ledger accounts for every request, including the exact Retry and reveal requests.

## Trade-offs

- The title and actions share the first line when the Reader has room. A phone gives the open title its own row, and enlarged text can wrap the controls onto a row below the title. Compaction retains the full accessible title and uses the existing scroll spacer, which can briefly leave extra space above the first Post at 150% text.
- Page keeps its current number and qualified total visible beside the icon. Refresh and More use icons with localized tooltips and accessible names. Touch interaction depends on recognizing the symbols. The existing Latest link and order indicator follow the three core controls, so they can use some of the compact title’s width.
- Routine freshness now takes one More activation and is announced as part of the menu description. The existing checking, restored, and completion announcements still surface without a menu interaction. Failed checks and arrivals stick at the top of the Post pane while actionable, so that row can temporarily cover part of a Post during deep scrolling.
- The feedback area reserves one text line even when quiet. Clipboard feedback occupies that line in place of the terminal message, while Page’s accessible name keeps the terminal indication.
- The Reader header reserves an extra 5 CSS pixels where lateral insets would otherwise put the keyboard outline at the safe edge. Other Reader pane content uses the underlying inset.
- The scripted clock advances the Retry cooldown and keeps the failure replay short. Edge separately exercises the real idle interval. Synthetic captures qualify the built app on these fixtures. Installed-profile verification belongs to the parent integration.
