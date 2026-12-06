# Deliberate personal-destination actions (#139)

## Replay

Use Node `24.22.0`, npm `11.21.1`, dependencies from the lockfile, and Edge and Chrome. Each browser context executes `dist/tsdm-ui.user.js` with deterministic forum responses. Navigation fixtures use the same request interception or a local redirect server. The viewport for all five #139 cases is 390 × 844 CSS pixels.

```sh
npm ci
npm run build
shasum -a 256 dist/tsdm-ui.user.js
for channel in msedge chrome; do
  TSDM_E2E_CHANNEL="$channel" npm run test:e2e -- --grep '#139 phone'
done
```

The [evidence ledger](personal-destinations-139-evidence.json) identifies the baseline and candidate builds and records the exact selection for the matched regression replay. Run `npm run evidence:verify -- evidence/runs/<run-id>` to check the reporter's file manifest. The acceptance attachments include screenshots, measured focus bounds and fixture request ledgers. To reproduce the first failures, build `fec654a` with the four #139 test sources copied from the failure-first run's `synthetic/` directory. The first run preceded production edits. Its read-only fallback case also exposed a test-harness issue with macOS select key behavior, which the final fixture avoids.

## Acceptance observations

- Messages entry is passive. Load reads the list once. A named Peer link and an initial sit beside Details and the two-line excerpt. Keyboard Details reveals the entire preview and the exact native continuation URL. The request ledger stays at one list request through inspection. Activating the Peer separately issues one conversation request with the returned Peer ID and focuses the exact last private message. The in-app and native Peer links expose the read warning.
- Notices entry is passive. The visible warning is adjacent to Load and Refresh, and both reference it as an accessible description. A gated Load exposes pending state. The browser asserts all returned paragraphs, uses Tab to reach the exact Post link, follows it to the correct page and focuses the Post. Back restores the selected Notice and request ledger. A gated Refresh retains the previous Notice while pending, a dropped response leaves it visible with an effect warning, and a final deliberate refresh shows the explicit server-provided empty state. The fixture records three Notice GETs and one Thread GET.
- Search presents Keywords, Author and the credit or frequency warning with Search in the initial viewport. Secondary criteria start collapsed. The fixture verifies defaults, edits two criteria, restores one to its default and collapses the disclosure with one change. The ledger contains one form GET on entry, one current-form GET on activation and one POST containing the selected order, the reset time range and the other native defaults. Two fallback fixtures expose all supplied controls when both primary inputs are absent or unusable.
- The three journeys verify flat rows and keyboard focus at 390 × 844. Screenshots cover the focus and state transitions. Browser keyboard navigation at a phone-size viewport supplies repeatable evidence. Physical-device and installed-profile checks belong to the parent integration.

## Regression observations

The matched replay passed all 55 cases in both Edge and Chrome on the same userscript. The wider Edge comparison covered 200 older cases per build. Nine failed on both the baseline and the candidate. Five additional intermediate observations concerned locators that selected hidden preview copies or a fixture that used one oversized Peer preview to create scroll. The updated fixtures passed in both matched replays. The ledger records the two wider runs and the corresponding test names.

The build, type check, lint, formatting and portable external consumer passed. The consumer used an offline copy of the supplied npm cache supplemented with already cached TypeScript metadata.

## Trade-offs

- A Peer initial gives every row a visual identifier without requesting an avatar. Members can share initials, so the link displays and announces the Peer name. The timestamp and unread marker remain in the row.
- A two-line excerpt keeps list actions reachable. The full preview and native handoff cost an extra Details activation. Local disclosure state belongs to the mounted list, so it requires no history or persisted private data. The separate Peer link carries the effect warning and owns the read.
- Messages and Notices put the short action area ahead of background details. A native disclosure holds the longer explanations and supplementary handoff links. Loaded nonempty rows provide visual success feedback while the status remains available to assistive technology. Pending, retained, failed and explicit-empty states have space on screen.
- Complete Notice text can put its Post link below the first viewport. The link stays in normal keyboard order with scroll room for its focus outline. Return uses the existing selected-row restoration and cached result.
- Search keeps the common form short by collapsing the secondary controls. The count compares whole fields against native defaults, so reverting a choice removes it from the count. Every offered field is visible in fallback, which can require more scrolling. Form controls keep their native defaults and restrictions, and submission uses the existing current-form validation and effect path.
- A fallback Search form can qualify by its same-origin forum Search POST action and native hidden submit marker. The parser still checks command fields and rejects ambiguous forms. This lets a form with absent primary inputs display its supplied controls while retaining the existing Keywords or Author admission rule for a POST.
- The tests reuse authored endpoint fixtures and the built userscript. The list-restoration fixture now uses several distinct Peers to create scrolling under the shorter row layout. This preserves realistic scroll coverage without depending on an unbounded preview.
