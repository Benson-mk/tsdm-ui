# Board checks and current-page refresh (#140)

## Replay

Use Node `24.22.0`, npm `11.21.1`, the locked dependencies, and Edge or Chrome. Each case runs `dist/tsdm-ui.user.js` against intercepted forum requests in an offline browser context.

```sh
export PATH=/private/tmp/tsdm-forum-im-tools-1204/npm-pinned/node_modules/.bin:/private/tmp/tsdm-forum-im-tools-1204/node-v24.22.0-darwin-arm64/bin:$PATH
npm ci --offline --cache /private/tmp/tsdm-forum-im-npm-cache-1204
npm run build
shasum -a 256 dist/tsdm-ui.user.js
for channel in msedge chrome; do
  TSDM_E2E_CHANNEL="$channel" npm run test:e2e -- board-checks.spec.ts --grep '#140'
done
```

Run `npm run evidence:verify -- evidence/runs/<run-id>` for exact manifest coverage, byte sizes, and SHA-256 verification. The [evidence ledger](board-page-actions-140-evidence.json) identifies the archived receipts and provides the full regression commands. The archive includes both userscripts and a manifest for the entire unpacked directory. The two Edge baseline receipts use `427ab36`. To replay the first failures, copy `synthetic/board-checks.spec.ts` from the first receipt's directory into that revision and use the same build and test commands. That run preceded all production changes. The second baseline replay used the refined fixture and confirmed that the check could not be activated from the scrolled Board.

## Acceptance observations

- At 783 × 872, the Board header remains at the pane edge and keeps its square upper and 12 px lower corners. The title opens the returned statistics and subordinate Boards. The two viewport heights exercise both limits in `min(28dvh, 16rem)`. Tab reaches the last subordinate Board link by scrolling About internally and leaves its complete focus outline visible.
- The circular arrow has the localized name and tooltip **Check for new threads**. On Board 5, page 2 with `filter=typeid`, `typeid=3`, and `orderby=dateline`, the first check establishes the page-1 baseline. A subsequent response offers **Show 1 new thread**. Before reveal the retained Reader, selected Thread, existing rows and measured row offset survive. A failed check keeps the rows and offers **Retry check** after the established backoff. The check and Retry both send page 1 with the same criteria. Reveal uses the staged rows without a further read.
- **Board actions → Refresh this board page** sends page 2 with the same filter and sort on each activation. A changed response updates the rows immediately. The delayed case keeps focus on Board filters after the member moves it there and preserves the row offset measured during the read. When the member instead focuses a row that disappears, focus lands on the surviving anchored Thread. A failed refresh keeps previous rows and exposes **Retry refresh**.
- The screenshots and geometric measurements cover the 783 × 872 Board menu, the open and internally scrolled About, and the focus fallback. The selected regression replay covers retained Reader and writing continuity, Board/index anchors, native categories, smaller layouts, locale and theme changes, forced colors, and clock-driven failure and recovery. Installed-profile qualification belongs to the parent integration.

## Regression results

Edge passed 95 of 98 cases on the first matched run and Chrome passed 96 of 98. The `J8.repair-account-edit-prepare` and `J8.repair-account-edit-send` account-status assertions also fail against the `427ab36` userscript in both browsers. The Chrome baseline initially timed out setting up one browser context. The repeat reached the same account-status assertion. `UI84.stale-account-error` in Edge observed an extra request before the fixture had settled, then passed all three repeats on the same #140 build. The receipts preserve all these observations. The build, type check, lint, formatting, and diff checks passed.

## Trade-offs

- The Board title is the About trigger. Long titles can truncate visually in compact panes while the accessible name and tooltip retain the full title. This removes a separate disclosure row and keeps the existing localized About description.
- The header uses the discovered Board category and the existing neutral fallback when the native directory has supplied no category. Its gutters leave space for the focus outline. About stays inside the sticky header and gets its own scroll area so subordinate Boards remain keyboard reachable without using the Thread list as their scroll area.
- The visible circular arrow checks for arrivals. Refreshing the displayed page costs one menu activation and can immediately change its rows. The existing staging, account checks, and backoff still govern arrival checks. A successful current-page replacement starts a fresh observation for that Board result.
- The current Board uses the existing workspace navigation read with fresh transport. The Board retained beside a Reader uses the existing qualified scoped read. The live Board offers immediate explicit Retry, while the retained Board keeps the scoped read's backoff and retries the same failed operation.
- The layout captures scroll and focus immediately before applying the response. A surviving control keeps focus. If a Board control disappears, the layout favors a visible selected or anchored Thread, then brings an available fallback into view. At the top, refresh stays at the top so newly returned rows are visible. With no surviving anchor, it keeps the available scroll offset. These observations live in the current view and require no recovery format change.
- The deep-scroll check test uses pointer coordinates on the sticky control because the browser test locator's automatic scroll step can move the list first. Keyboard paths are covered separately through actual menu and disclosure activation. Fixture requests, screenshots, and measurements are synthetic evidence for this ticket.
