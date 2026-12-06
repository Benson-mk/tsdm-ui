# Local reply draft recovery (#143)

## Acceptance observations

- Board 5 offers one direct action named for its Thread or a chooser when it has several local reply drafts. Board 9 returns the same Thread row and offers no Board or row resume action for Board 5’s draft. A fresh tab with no title for Thread 43 offers **Resume reply in Thread 43**, then opens the exact Thread.
- The Board, Thread row, phone Drafts screen and failed-read recovery preserve literal BBCode, the exact native Thread and addressed Post, a changed Category, an unchecked Signature and the selected filename. The failed page-2 read returns HTTP 503. Recovery keeps that destination and makes zero further requests. Every #143 fixture rejects unexpected requests, including all writes.
- Local reply drafts appear as soon as Drafts opens. Forum drafts load separately on explicit activation and retain their own resume controls. Authoring from the same document keeps selected file bytes. A fresh tab exposes the named Reattach and Remove controls, and attempting Send with the unavailable file stops before publication.
- A conflicting schema 4 reply and its durable counterpart both remain visible after Board resume. The existing choice guard stays in force. A reply received from another tab can also be opened while the Reader already shows its Thread.
- The synthetic evidence records the userscript SHA-256, browser channel and version, viewport, individual request URLs and counts, assertions and SHA-256 hashes for the captures. The seven failure-first journeys reached their missing resume controls in Edge against integration at `93f308e` before production changes. The retained baseline receipts keep the earlier fixture correction runs as distinct observations.

## Replay

Use Node `24.22.0`, npm `11.21.1`, Playwright `1.64.1` and the lockfile. Each browser context exercises the built userscript against deterministic forum fixtures.

```sh
export PATH=/private/tmp/tsdm-forum-im-tools-1204/npm-pinned/node_modules/.bin:/private/tmp/tsdm-forum-im-tools-1204/node-v24.22.0-darwin-arm64/bin:$PATH
npm ci --offline --cache /private/tmp/tsdm-forum-im-npm-cache-1204
npm run build
shasum -a 256 dist/tsdm-ui.user.js
npm run typecheck
npm run lint
npm run format:check
cases='IM143|#142 |UI105\.|CANVAS132\.|REVIEW126\.writer-history|B1\.|UX106\.(switch|reload|legacy-|nonreply-return|attachments)|UX107\.(fresh-tab|conflict:|file-capability|legacy-projection-|legacy-divergence)|J6\.draft-list|#123 Drafts'
for channel in msedge chrome; do
  TSDM_E2E_CHANNEL="$channel" npm run test:e2e -- \
    forum-im-143-reply-recovery.spec.ts reader-reply-field.spec.ts \
    reply-layout.spec.ts public-writing-canvas.spec.ts stable-board-browsing.spec.ts \
    retained-replies.spec.ts drafts.spec.ts --grep "$cases"
done
```

Replay the failure-first journey with the test snapshot from each baseline receipt and the built `93f308e` userscript. For the pre-#142 compatibility replay, apply the #143 patch to `09bd96d`, build, and run only `forum-im-143-reply-recovery.spec.ts` in each browser. Run `npm run evidence:verify -- <run-directory>` to verify a run’s manifest. Installed profile qualification belongs to #136.

## Trade-offs

- The Board index and row use the writing context’s saved Board ID. A duplicate or moved row on a different Board gains no local action, and Drafts remains available globally.
- The title comes from the current Reader, the owning Board rows or qualified Thread history. A fresh tab without any of those uses the Thread number immediately. This leaves durable records and their older shapes intact and avoids a title-only request.
- One draft gives a direct action. Several share a native keyboard-operable disclosure that adds one activation and keeps the closed index compact. The row action takes space for a 44 CSS pixel target and keeps its accessible name tied to the exact Thread.
- Drafts makes local replies available before requesting Forum drafts. The member loads the server list explicitly, using its own controls and status.
- Resume uses the existing Thread navigation and writing selection rules. A cached Thread can open without a read, a cold Thread may read once, and failed-read recovery can stay on the failed destination. A competing writer or version stays subject to the existing guard. Same-document attachment bytes stay available, and a fresh tab keeps the filename and repair actions.
- Synthetic replay exercises the actual browser storage. The legacy conflict fixture seeds the existing page-session boundary to make a competing version repeatable. The unavailable-file guard is tested with a deliberate isolated Send activation after resumption and a zero-write assertion.
