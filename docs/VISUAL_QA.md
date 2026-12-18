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
