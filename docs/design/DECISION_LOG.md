# Design decision registry

| ID | Decision | Status | Evidence |
|---|---|---|---|
| REF-001 | Home v0.3, dark palette and primary interaction locked | APPROVED REFERENCE | Frozen prototype and reference images |
| REF-002 | Mode selector formal Uzbek strings, translucent scrim, sheet grip | VISUAL PASS | CR-003 run #3 |
| NAV-001 | Five root tabs, Play opens sheet not a route; contextual/task screens hide root nav | REFERENCE LOCKED | frozen HTML, CR-003 |
| NAV-002 | Explicit internal back targets retain catalog search/filter and entry context; safe direct-link fallback | IMPLEMENTED / CI PASS | run 50317073384; review pending |
| NAV-003 | Route changes focus main and reset scroll; query edits do not remount/focus reset | IMPLEMENTED / CI PASS | run 50317073384; review pending |
| MOT-001 | Motion tokens and transition directions derived from navigation; reduced motion must eliminate decorative transforms | IMPLEMENTED / CI PASS | run 50317616087; review pending |
| ERR-001 | Real error/empty/loading state families with recovery actions, no simulated real metrics | PLANNED | design/10-feedback-errors |
| ART-001 | Preserve current assets until game-specific visual direction is approved | LOCKED | frozen prototype |

| FND-001 | Semantic CSS tokens retain exact reference palette, spacing, type and geometry; no new runtime dependency | IMPLEMENTED / CI PASS | run 50318647462; 9 byte-identical captures |
| CMP-001 | Explicit semantic Button/ActionLink/Icon/Chip/Field variants; touch-safe hover, inset keyboard focus | IMPLEMENTED / CI PASS | run 50319180630; 9 byte-identical captures |

| HOME-001 | Compact Home recommendation grid, truthful local-room/history display, cold-start title; provisional numeric GDD fields omitted | IMPLEMENTED / CI PASS | run 50320096348; visual review pending |

| GAME-001 | Initial five games selected; easy social mechanics first, Imposter flagship gated; others deferred | DIRECTION DECIDED / GDD PENDING | docs/product/GAME-001.md |

| G01-001 | Friends-only 5-round binary choice, fixed roster, sealed votes, timed aggregate reveal, no ranking | SELECTED SPEC / REVIEW PENDING | docs/product/games/G01-CHOICE.md |

Update the status and evidence only after verified work. No new palette, typography family, GDD parameters or game mode eligibility become approved by this registry.
