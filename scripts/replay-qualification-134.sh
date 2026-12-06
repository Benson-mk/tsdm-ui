#!/bin/bash
set -euo pipefail

cd "$(git rev-parse --show-toplevel)"
export TSDM_E2E_CHANNEL="${1:?specify msedge or chrome}"
case "$TSDM_E2E_CHANNEL" in msedge|chrome) ;; *) exit 2 ;; esac
lane="${2:?specify core, effects, loopback, adjunct, or timers}"
archive="$(cd "${TSDM_REPLAY_CANDIDATE:?select the directory containing the archived userscript and SHA256SUMS}" && pwd -P)"
root="$(cd "${TSDM_REPLAY_EVIDENCE:?select a separate evidence output directory}" && pwd -P)"
candidate="$archive/tsdm-ui.user.js"
[[ "$(node --version)" == v24.22.0 && "$(npm --version)" == 11.21.1 ]]
(cd "$archive" && shasum -a 256 -c SHA256SUMS)
cmp dist/tsdm-ui.user.js "$candidate"

case "$lane" in
  core)
    files=(tests/e2e/{persistent-destinations,task-canvas,board-reader-controls,post-actions,reader-activity,public-writing-canvas,private-writing,navigation-history,responsive-navigation,palette-boundaries,replies}.spec.ts)
    select='REVIEW126\.|NAV127\.|CANVAS128\.|CONTROLS129\.|POST130\.|READER131\.|CANVAS132\.|DOCK133\.|J124\.(combined|document-history|cold-latest-history)|IM66\.appearance-|UI91\.dark-forced:|J77\.private-(send|composition):|J4\.reply-send-'
    options=(--grep "$select" --grep-invert 'real-timer' --workers=1 --timeout=35000)
    ;;
  effects)
    files=(tests/e2e/{integrated-ui-ux,pending-replies,edit-post}.spec.ts)
    options=(--grep 'UX112\.owner-toolbar-shortcut|UX111\.(sending|unknown):|UX61\.conflict-disclosure' --timeout=18000 --workers=1)
    ;;
  loopback)
    files=(tests/e2e/{redirect-fixture-boundary,navigation,search,notices,post-permalink,thread-history,latest-reply,writing,downloads,private-history,drawer-redirect-guard}.spec.ts)
    select='FIXTURE134\.refuse|J2\.(nonfinal-lastpost|session-redirect)|J3\.search-redirect:|J11\.search-native-bootstrap:|J10\.notices-(target-delayed-image|target-reader-intent|return-remount):|UX104\.destination-|IM68\.filtered-return:|B2\.latest-|J5\.redirect-writing:|J8\.download-current-cache:|J76\.private-redirect-page:|IM66\.redirect-'
    options=(--grep "$select" --workers=1 --timeout=12000)
    ;;
  adjunct)
    files=(tests/e2e/{navigation-history,navigation,destination-states,search,notices,private-history,latest-reply,page-picker,thread-checks,writing,explicit-replies,replies,palette-boundaries,safe-area-edges,browser-edges,visual-viewport,reply-layout}.spec.ts)
    select='J122\.(drawer|latest-retained|refresh)|J124\.recovery-notice-insets|J3\.search-integrated-(section|origin|appearance|reader-refresh)|#123 Notices|J10\.notices-responsive-categories|J76\.private-(context-return|drawer|locales)|UI86\.|UX100\.|IM72\.|IM73\.|IM74\.|UI91\.(quote-review|controls|boundaries|category-retention|selected-thread)|UI92\.|UX112\.simple-menu-|UX111\.(sending|unknown:)'
    options=(--grep "$select" --workers=1 --timeout=15000)
    ;;
  timers)
    files=(tests/e2e/{reader-activity,thread-checks,private-updates}.spec.ts)
    options=(--grep "${TSDM_134_TIMER_GREP:-READER131\.real-timer-default|UI89\.(real-timer|retained-real-timer)|J78\.private-real-(timer|cooldown)}" --fully-parallel --workers=2 --timeout=75000)
    ;;
  *) exit 2 ;;
esac

destination="$(mktemp -d "$root/replay-$lane-$TSDM_E2E_CHANNEL.XXXXXX")"
printf '%s\n' "$destination"
{
  printf '#!/bin/bash\nset -euo pipefail\n'
  printf 'result_dir="$(cd "$(dirname "$0")" && pwd -P)"\n'
  printf 'cd "$(git rev-parse --show-toplevel)"\n'
  printf 'export TSDM_E2E_CHANNEL=%q\n' "$TSDM_E2E_CHANNEL"
  printf '%q ' npm run test:e2e -- "${files[@]}" "${options[@]}" --retries=0
  printf '%s\n' '--output="$result_dir/playwright-results"'
} > "$destination/command.sh"
result=0
/bin/bash "$destination/command.sh" > "$destination/playwright.log" 2>&1 || result=$?
printf '%s\n' "$result" > "$destination/exit-status.txt"
cat "$destination/playwright.log"
receipt="$(sed -n 's/^Authored synthetic evidence: //p' "$destination/playwright.log")"
[[ -f "$receipt/manifest.json" ]]
mv "$receipt" "$destination/receipt"
npm run evidence:verify -- "$destination/receipt" | tee "$destination/receipt-integrity.log"
cmp dist/tsdm-ui.user.js "$candidate"
exit "$result"
