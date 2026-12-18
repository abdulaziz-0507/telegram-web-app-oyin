# Skill application — first React vertical slice

Scope: preserve original v0.1 baseline and migrate a connected discovery/room slice. No production multiplayer claim.

1. frontend-design: read anthropics/skills skills/frontend-design/SKILL.md (blob a5333457c414d20d625f307df945842c0952ecc3) and LICENSE.txt. Applied a reference-locked charcoal/white palette, compact mobile game-specific canvas, original baseline game artwork, clear dominant action and purposeful sheet motion. No generic redesign.
2. ui-ux-pro-max: read pinned source 0c17f2c5cf3bb1fc5fc21eb5f30dbd47ef8653a5, SKILL.md, quick-reference critical sections and pro-rules. Applied static fallback: tap targets, visible focus, semantic tokens, readable labels, safe-area. Python data search/preview not run; this is not a verified database match.
3. vercel-composition-patterns: read SKILL.md and architecture-avoid-boolean-props / patterns-explicit-variants. Separate screens, reusable header/section/game-card/rows/sheet, explicit route variants, no boolean-mode component explosion.
4. vercel-react-best-practices: read SKILL.md and client-localstorage-schema, rerender-derived-state-no-effect, rerender-no-inline-components. Typed domain pure functions, derived UI data, minimal versioned storage with validation and guarded access, top-level components.
5. web-design-guidelines: read SKILL.md and bundled references/command.md (blob 3eb3a212b7b89493922ea418489d4c6f67ae8bd5). Static review targeted semantic links/buttons, focus-visible, native dialog, labels, safe-area, reduced motion, image dimensions, URL query state and useful empty states. Real browser and assistive-tech verification remain pending.
6. playwright-cli: pending CLI source review and browser execution. Playwright test specs capture Home, mode sheet, game details and lobby, check eligibility, room capacity and persistence. No screenshots have been produced or inspected.
7. supabase-postgres-best-practices: deferred to database schema and RLS stage, not applied to local client data.

Source consultation, no third-party skill code installed. Full skill security audit and pinned installation remain separate. UX skill data scripts not executed.

## Visual contract
Palette: background #0A0A0C; surface #141417; elevated #1D1D22; text #F5F5F7; secondary #B5B5BA. Typeface: system sans; consistent weights; no new accent. Composition: primary white CTA, two quick mode cards, context-aware game grid and compact list; Home excludes empty history or nonexistent ongoing rooms. Use original baseline artwork, no simulated iOS chrome. 4/8 rhythm, min 44px interaction targets, fixed floating tab bar, safe areas, no decorative autoplay. No live user statistics.

## Known limitations
No actual runtime or screenshot proof. Initial recommendations use editorial order and local game history, not full RE-001. Room creation and ready validation are local; launching game sessions is still pending. Random/competitive screens explicitly state they are not implemented. The new React app is not a full replacement for the frozen HTML.

## Subsequent verified work
CR-003, D01 and D02 supersede initial NOT RUN statements for npm/typecheck/build/CI browser and screenshots. D01 uses URL-derived navigation, source state, focus and reliable role-based tests; D02 consults official Motion docs and centralizes policy, duration and reduced motion. Run 50317616087: 10 unit + 8 browser PASS; 9 screenshots inspected. Playwright CLI source and test/attachment refs reviewed; interactive CLI session not executed. UI/UX Pro Max Python scripts and Supabase skill remain deferred. Physical Telegram devices, assistive tech and subjective animation review not claimed.

## D03 and D04
D03: frontend-design, UX Pro Max static references and web guidelines applied to semantic CSS tokens/contrast/touch. Resolved declaration equality and 9 exact image matches; 320/390/430 tests. D04: Vercel composition explicit variants and semantic controls, UX touch and web guideline focus; 10 unit/10 E2E and 9 exact image matches. UI/UX Python search, interactive Playwright CLI and physical Telegram/AT remain not run. No third-party skill code installed.

## D05 Home
Applied previously reviewed frontend-design (compact reference composition), UX Pro Max static rules (mobile sizes, legibility), React composition/pure derived state, web guidelines (semantic actions), and Playwright screenshot evidence. Run 50320096348: 13 unit, 12 E2E; five changed/new captures inspected, seven off-scope captures byte-identical. No claim of new skill installation, production recommendations, or physical-device QA.
