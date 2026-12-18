# BIZBIR checkpoint — design branch stack

References: Home v0.3 locked; selector and frozen HTML preserved. Foundation CR-003 run 50315985919: 5 unit, 4 E2E, 9 screenshots inspected. Foundation remains draft and main unchanged.

| CR | Branch / PR | Evidence | Status |
|---|---|---|---|
| D00 governance | design/00-governance / #2 | run 50316755692 | CI PASS; review pending |
| D01 navigation | design/01-navigation / #3 | run 50317073384, 8 unit, 6 E2E, 9 screenshots | CI PASS; review pending |
| D02 motion | design/02-motion / #4 | run 50317616087, 10 unit, 8 E2E, 9 screenshots, 320/430 viewport tests | CI PASS; review pending |
| D03 foundations | design/03-foundations / #5 | run 50318647462; 10 unit, 9 E2E, 9 identical screenshots | CI PASS; review pending |
| D04 components | design/04-components / #6 | run 50319180630; 10 unit, 10 E2E, 9 identical screenshots | CI PASS; review pending |
| D05 home | design/05-home / #7 | run 50320096348; 13 unit, 12 E2E; 12 screenshots, seven exact matches | CI PASS; review pending |
| GAME-001 portfolio | product/game-001-portfolio | docs/product/GAME-001.md | DIRECTION DECIDED; GDD pending |
| G01 GDD | product/g01-gdd | docs/product/games/G01-CHOICE.md | SPEC SELECTED; implementation pending |
| E01 session core | engine/session-core | docs/engine/SESSION-CORE.md | CI PASS; review pending |
| E02 PostgreSQL API | engine/02-postgres-api | docs/engine/E02-POSTGRES-API.md | CI PASS; review pending |
| E03 realtime | engine/03-realtime | docs/engine/E03-REALTIME.md | IMPLEMENTED; CI pending |
| D06 catalog | design/06-catalog (planned) | Browse/context states, recommendation fallbacks and approved GDD metadata | AFTER GDD |

Next: verify E03; then G01 gameplay UI and client integration; do not promote provisional game metadata. Follow docs/design/EXECUTION_OS.md, one branch per scope. Real Telegram device, accessibility and visual review remain pending. No final product claim, no gameplay engine integration, no real matchmaking, no production database or RE-001 implementation. Draft metadata and mode eligibility await GDD. Do not merge to main without review.
