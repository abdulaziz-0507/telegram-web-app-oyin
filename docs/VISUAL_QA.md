# CR-003: mobile visual QA

Baseline: frozen prototype and approved Home/Selector/Details reference. No production or gameplay expansion.
Evidence: GitHub Actions run 50315543436, artifact 17234829203, 6 inspected screen captures (390 CSS px width, JPEG). Prior full verification run 50314823364 passed (2 E2E tests). Audit run captured 6 states but failed on ambiguous catalog heading locator, not an app crash; remaining 3 states require retest.

| Step | Observed | Correction |
|---|---|---|
| Home | Oversized cards, typography and strong UI density | Smaller card height, title hierarchy and row rhythm; preserve original art |
| Mode selector | Overblurred home, heavy cancel, no functional grabber | Translucent scrim, neutral dismissal, drag handle (plus close/Escape) |
| Context catalog | Main tab bar incorrectly visible; large cards and multi-line draft note pushed list below fold | Hide root nav in tasks, compact cards/note |
| Game details | Page begins mid-scroll; hero/title header clipped, rules action below fold, tabs replace footer | Reset on screen changes, dedicated sticky dual action footer, center subheader and metadata chips |
| Room settings | Tab bar competes with room CTA | Task shell, bottom CTA; keep validated current fields only |
| Lobby | Tab bar competes with task; local demo clearly identified | Task shell; real gameplay/invites stay pending |
| Browse/Profile/Rank | Not captured in run #2 due to test locator | Correct exact-name locator; capture during rerun |

Limitations: screenshots inspected from CI logs; local extraction unavailable. 390px mobile Chromium only; physical devices, full accessibility audit, RTL and Telegram host behavior not validated. UI/UX Pro Max script not executed. Original HTML unchanged. Re-test required before accepting CR-003.

## Post-fix verification
Run #3: https://github.com/abdulaziz-0507/telegram-web-app-oyin/actions/runs/50315985919
Artifact: https://github.com/abdulaziz-0507/telegram-web-app-oyin/actions/runs/50315985919/artifacts/17234829775

Install, typecheck, 5 unit tests, production build, Chromium installation and 4 E2E tests: PASS. All nine screenshots inspected from fresh CI captures.

| Step | Post-fix assessment |
|---|---|
| Home | Clear white primary CTA, compact 2×2 grid, root navigation; new-user empty history intentional. |
| Selector | Legible three mode rows, home remains identifiable, close/cancel/drag tested. |
| Context catalog | Distinct contextual title and mode, no tab bar, readable compact list; scroll to remaining games. |
| Details | Header and artwork visible from page top; both sticky actions visible; rules require scrolling on compact viewport (not clipped from document). |
| Room setup | Centered title and bottom action; only implemented capacity field exposed, no fake settings. |
| Lobby | No unrelated root navigation; demo is explicit; start/invite integration pending. |
| Browse | Root navigation appears; two recommendations and grouped catalog; remaining games reachable by scrolling. |
| Profile | Genuine local count and empty history; settings below fold. |
| Rank | Honest empty leaderboard; no fabricated rating/live activity. |

Status: mobile visual regression PASS for the specified test flows; reference fidelity still limited by simplified prototype artwork, draft GDD metadata and not-yet-implemented screens/flows. Physical-device/Telegram/accessibility approval remains pending. Next: gameplay/session integration and authoritative results, then later matchmaking/RE-001.
