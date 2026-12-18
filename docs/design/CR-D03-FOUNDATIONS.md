# CR-D03 — Design foundations

Base: design/02-motion (8d8799f9c6adfb543d2b27bb9b347256659fbf1a). Reference: approved Home v0.3 and frozen prototype; run 50317616087 nine-screen visual evidence. Goal: one semantic visual source of truth without redesigning the UI.

## Source/rule application
- frontend-design (anthropics/skills; reviewed blob a5333457c414d20d625f307df945842c0952ecc3): preserve original point of view; purposeful visual identity, not a generic accent or decorative metric.
- UI/UX Pro Max (pinned 0c17f2c5cf3bb1fc5fc21eb5f30dbd47ef8653a5, SKILL and pro-rules): accessible contrast, 44px minimum target, consistent spacing, safe-area, limited elevation. Static source guidance only; database/Python search not executed.
- Vercel web guidelines (reviewed source, blob 3eb3a212b7b89493922ea418489d4c6f67ae8bd5): maintain focus visibility, legibility, responsive reflow.
- Playwright test reference: computed token and target checks across 320/390/430 and nine-screen screenshot regression. No third-party skill package execution claim.

## Decisions
| Layer | Contract |
|---|---|
| Color | canvas #0a0a0c, surface #141417, raised #1d1d22, selected #29292f, primary #f5f5f7, secondary #b5b5ba, primary action white with dark ink; existing border, scrim, glass and success color retained |
| Typeface | native system sans, font sizes 11–28px as already used; preserve real reference hierarchy and legibility; no remote font dependency |
| Weights/line height | existing 500/600/650/700 and 1.18–1.5 retained; component-specific consolidation deferred to D04 |
| Spacing | current 4/8 rhythm with intentional 1/2/3/5/6/9/10/11/13/14/18/20/etc. measured exceptions; don't round values and shift screens in this refactor |
| Radius | existing 8–28px, circle and full pill; no new stylistic shape |
| Elevation | current glass/sheet scrim, subtle border and nav shadow, no glow/neon |
| Interaction & layout | 44px minimum target, 48px standard; 520px max shell; current safe-area insets and fixed CTA spacing retained |
| Status | existing success only; warning/error/offline semantic colors selected with actual D10 states, not decorative badges |

Reject sweeping theme change, wholesale font replacement, copying external UI, or rounding every existing dimension without evidence. Source values resolved from token CSS match the previous declarations (excluding equivalent root/import changes). Legacy token values and compatibility aliases are intentionally retained; D04 will consolidate component variants and deprecated dimensions under regression checks.

## Implementation & gate
- `src/styles/tokens.css` canonical semantic values; `global.css` references them. Existing motion CSS remains owned by D02.
- No extra runtime package or language for a CSS problem. CSS is native and Playwright + TypeScript tests computed values. More languages only when the task justifies them (SQL for DB, Python for offline analytics, etc.).
- Unit/build and E2E suites; computed text-on-canvas, secondary-on-raised, action ink and focus contrast; primary CTA and tab dimensions, viewport overflow at 320/390/430; nine settled screenshots.
- This is a token migration, not pixel-perfect certification or WCAG compliance. No game rules, data, logic, modes or reference artwork changed.

## Verified evidence
Run 50318647462: install/typecheck/10 unit/build/9 E2E PASS. All 9 settled JPEGs byte-identical with D02 captures; computed contrast/touch and 320/390/430 checks passed. Responsive PNGs in artifact 17235867071 (not manually inspected individually). No visual change to reference. Review pending.
