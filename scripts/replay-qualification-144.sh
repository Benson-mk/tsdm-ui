#!/bin/bash
set -euo pipefail

channel="${1:?specify msedge or chrome}"
lane="${2:?specify acceptance, historical or focused}"
root="${3:?specify an evidence output directory}"
case "$channel" in msedge|chrome) ;; *) exit 2 ;; esac
mkdir -p "$root"
root="$(cd "$root" && pwd -P)"
cd "$(dirname "$0")/.."

[[ "$(node --version)" == v24.22.0 && "$(npm --version)" == 11.21.1 ]] || {
  echo 'Use Node 24.22.0 and npm 11.21.1.' >&2
  exit 2
}
candidate=dist/tsdm-ui.user.js
expected=43a8098f8fbbd6c594c308be0742648f8ee797ff412a8bb87d66f336400d5e94
check_candidate() {
  printf '%s  %s\n' "$expected" "$candidate" | shasum -a 256 -c -
}
check_candidate

case "$lane" in
  acceptance)
    files=(tests/e2e/{stable-board-browsing,task-canvas,private-history,notices,search,board-checks,reader-activity,reader-reply-field,forum-im-143-reply-recovery,public-writing-canvas,explicit-replies,reply-layout,visual-viewport}.spec.ts)
    select='B1\.|J138\.|#139 phone|#140 |#141 |#142 |IM143 |IM144 |CANVAS132\.(new|edit)|UX110\.(composition-|confirmation-order)|UI105\.(continuity|keyboard-growth)|IM74\.(viewport-pan|extremely-short)'
    ;;
  historical)
    files=(tests/e2e/thread-tools.spec.ts)
    select='UI85\.character-fallback-'
    ;;
  focused)
    files=(tests/e2e/{search,board-checks}.spec.ts)
    select='#139 phone|#140 |J3\.search-(overview:|submit:|current-form:|native-controls:|form-integrity:|readonly:|new-control:|redirect:)|J11\.search-(session:|envelope-identity:|contradictory-identity:|native-bootstrap:|native-envelope-conflict:)|UI90\.(stage-reveal|filtered-distant|stale-context|edit-removal|incomplete|unsupported|ownership|writing-recovery):|UX99\.(board-quiet-cycle|board-failure|clock-recovery):'
    ;;
  *) exit 2 ;;
esac

run="$(mktemp -d "$root/$lane-$channel.XXXXXX")"
status=0
export TSDM_E2E_CHANNEL="$channel"
npm run test:e2e -- "${files[@]}" --grep "$select" --retries=0 --workers=1 \
  --timeout=25000 --output="$run/playwright-results" > "$run/playwright.log" 2>&1 || status=$?
printf '%s\n' "$status" > "$run/exit-status.txt"
cat "$run/playwright.log"
receipt="$(sed -n 's/^Authored synthetic evidence: //p' "$run/playwright.log")"
[[ -f "$receipt/receipt.json" && -f "$receipt/manifest.json" ]]
mv "$receipt" "$run/receipt"
npm run evidence:verify -- "$run/receipt" | tee "$run/receipt-integrity.log"
node scripts/verify-qualification-144.mjs "$run/receipt/receipt.json" "$expected" "$channel" "$lane"
check_candidate
printf 'Replay evidence in %s\n' "$run"
exit "$status"
