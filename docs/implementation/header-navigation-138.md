# Header navigation and mobile bottom edge (#138)

The header provides Boards, Threads and Native forum. Boards exposes the directory, personal destinations, Account and Settings through the dock on desktop and a drawer on narrower screens. Threads toggles the public list beside the Reader, brings the retained list forward on a phone, and opens it from a personal destination. Back restores the previous Reader or list item. Selection of Messages, Saved, Notices or Drafts is passive until Load.

## Replay

Use Node `24.22.0`, npm `11.21.1`, Playwright from the lockfile, and installed Edge and Chrome channels. The browser contexts execute the built userscript against deterministic forum HTTP responses. The reporter records candidate SHA-256, runtime identity, fixture requests, measurements, accessibility snapshots and screenshot hashes.

```sh
npm ci
npm run build
shasum -a 256 dist/tsdm-ui.user.js
for channel in msedge chrome; do
  TSDM_E2E_CHANNEL="$channel" npm run test:e2e -- \
    tests/e2e/task-canvas.spec.ts --grep 'J138\.'
done
```

Run `npm run evidence:verify -- evidence/runs/<run-id>` for the directory printed by each replay. The checked-in [evidence ledger](header-navigation-138-evidence.json) identifies the first failing build, the verified candidate, the scoped observations and the regression runs. To replay the first failures, build `ba67af4` with `task-canvas.spec.ts` from that run’s `synthetic/` directory. The receipt archive contains the full fixtures and screenshots. Live installed-profile verification belongs to the parent integration.

## Acceptance observations

- From a public Thread, Boards reaches All boards, Messages, Search, Saved, Notices, Drafts, Account and Settings. The fixture checks the passive destinations before Load, Back to the exact Post, Back from a private conversation to the selected Peer link, and keyboard focus after dismissing Settings and the drawer.
- The desktop Thread list expands and collapses beside the Reader. At phone width and from personal destinations, Threads exposes the retained Board and the fixture ledger shows the return requires zero forum reads. Native continuation preserves the exact Board, Post and Peer URL. The route checks include passive Messages, Saved, Notices and Drafts, and actual document navigation verifies the native escape.
- At 600 CSS pixels the header shows text and at 599 it uses accessible icons. At 390 × 844 it covers English, Simplified Chinese and Traditional Chinese, keyboard order, 44 px controls, and 150% text. The Reader and writing surfaces fill the 390 px width through the bottom of the viewport. The safe area emulation supplies 24 px top, 18 px left, 20 px right, 12 px current bottom and 34 px maximum bottom. The reply UI keeps its Send control above that larger reserve.
- Dark mode keeps the original black surface and its visible region boundary. Forced colors preserves the header boundary and keyboard focus outline. The existing dark and forced-color menu and Board/Reader checks supplement the portrait receipts.
- The new browser journeys failed on the pre-change userscript before production edits. Its receipt preserves the missing Account action, permanent footer and earlier Thread-list label failures.

## Wider regression observations

The initial broad Edge replay included ten older palette, source editor and full-canvas cases that also failed on `ba67af4`. The ledger preserves their original observations separately. In a later run on the final userscript, Chrome reported a row-offset difference at a drawer resize. The fixture now positions a complete Thread row below the sticky header and waits for scroll rendering before resizing. The ledger records both forms of the journey. The final affected replay passed 107 of 107 cases in each browser on the same userscript SHA-256.

## Trade-offs

- Reuse the desktop dock and the narrow Boards drawer for the same destination controls. This removes the second desktop destination dialog and the mobile shortcuts to Messages and More. Personal destinations consequently take a second activation on mobile. Desktop Boards keeps the existing dock toggle and its independent scroll position.
- Make Account a disclosure within Boards. This keeps the current member or account status visible beside Settings and expands long names locally. Account inspection shares the drawer’s navigation and focus return without a separate modal or history entry.
- Keep public Thread list switching in place where a Reader is already open. Reopening from a personal destination uses the workspace’s retained-results history entry, so Back can restore that destination. A direct Thread with no retained Board still exposes the existing Board chooser.
- Use the displayed Board when it is the active narrow list and the workspace route for exact Post or Peer targets. Passive personal destinations need a native entry URL because their workspace history uses a directory placeholder. Handoff follows selected targets and leaves ordinary scrolling free of address changes.
- Keep the existing localized accessible labels for the three controls. Use the shorter visible labels at 600 px and above and let the header controls wrap if enlarged text needs another line. Below 600 px the localized names and tooltips carry the text while the 44 px targets fit on one row. The outside header controls reserve five pixels beyond a lateral safe inset for the focus outline.
- Return the bottom inset to whichever surface occupies the edge. The chrome can use the full width and height, while content reserves the larger of the current and stable bottom insets. A changing browser inset leaves some padding in exchange for keeping writing controls reachable.
- Reuse the product navigation, preferences, session recovery and host native-link path from the existing userscript. Adapt the prototype’s header arrangement selectively. The build fixture provides repeatable route and geometry evidence with browser-emulated insets, including conditions that a single physical phone or live member journey cannot reproduce on demand.
