# BIZBIR — Elite Design & Engineering Execution OS v1.0

Status: ACTIVE WORKING CONTRACT. Reference lock: Home v0.3 APPROVED, selector v0.2 visual pass, catalog and game details draft, frozen HTML immutable. No additional product decisions are approved by this document. Preserve existing copy, dark identity, original assets, Uzbek-first, algorithm-first. No imaginary activity, results, metadata or unsupported affordances.

## Branch strategy
Foundation `foundation/react-stack` remains frozen until reviewed. Work is a serial stack: each `design/NN-topic` has one narrowly scoped draft PR targeting the last accepted or tested predecessor. No empty branches and no merge to main without review. A succeeding branch may be prepared but is not accepted until predecessor passes its gate. Keep product functionality separate from UI geometry; no unrelated refactors. Track exact base SHA, branch and PR, references, decisions, skill evidence, before/after, risks and checks. If CI fails, fix within same branch; do not advance. For production secrets never use screenshots/logs with real data.

## Gate for every change request
G0 current evidence (source + screenshot and actual route). G1 inspect relevant skill source, license, references and exact revision; separate consulted vs executed. G2 decision contract: intent, variants, selected option, rejected alternatives, scope, tokens, responsive behavior, accessibility, failure states. G3 scoped implementation; modular typed contracts. G4 typecheck/unit/build, E2E, actual mobile screenshots, manual visual inspection; compare baseline; check 320/390/430 CSS widths as applicable; keyboard, reduced motion, focus, no overflow or obscured controls. G5 record evidence, known limits, status and review; no false PASS. Physical Telegram device and assistive technology need separate verification.

## Branch map
| Order | Branch | Scope / design decision deliverable | Skill guidance | Gate |
|---|---|---|---|---|
| 00 | design/00-governance | Decision registry, roadmap, repeatable CI | composition, web guidelines | docs and branch policy |
| 01 | design/01-navigation | root/task hierarchy, back-stack, query context, focus, URL recovery | React, composition, web guidelines | navigation matrix + E2E |
| 02 | design/02-motion | motion tokens, route/overlay transitions, touch feedback, reduced motion | Motion docs, frontend design, Playwright | no animation jitter; bounded timings; no fixed-footer relocation |
| 03 | design/03-foundations | semantic color, type, spacing, radius, elevation, safe area | UI/UX Pro Max, frontend design | reference delta, contrast, responsive |
| 04 | design/04-components | button/card/list/chip/header/form anatomy and variants | composition, frontend design | all states, no duplicate tokens |
| 05 | design/05-home | Home cold start/return/active/history | frontend design, UX | no fabricated metrics, action hierarchy |
| 06 | design/06-catalog | browse/context/filter/search, recommendation states | UX, frontend design | query + state test matrix |
| 07 | design/07-game-details | art, rules, meta, safe fixed actions | frontend design, web guidelines | scroll & action visibility |
| 08 | design/08-overlays | sheets, alerts, confirmations, toasts; dismissal and focus | web guidelines, Motion | keyboard/drag/focus matrix |
| 09 | design/09-room-lobby | room form, ready/disconnected/full/expired states | UX, composition | state visibility, no fake invites |
| 10 | design/10-feedback-errors | loading, empty, offline, retry, invalid routes, recoverable errors | UX, web guidelines | deterministic error fixtures |
| 11 | design/11-profile-rank | history, settings, empty rank, distinct rank metrics | frontend design, UX | real states only |
| 12 | design/12-game-art | each game distinct original thumbnail/hero, licensed asset manifest | frontend design, image generation as needed | approved art before replacing assets |
| 13 | design/13-accessibility | keyboard, focus, labels, contrast, text resize, touch, screen-reader checks | web guidelines, Playwright | measurable automated + manual gaps |
| 14 | design/14-telegram-responsive | viewport/safe-area/back integration, keyboard and host APIs | official Telegram docs | physical Android/iOS where available |
| 15 | design/15-performance | lazy routes/images, bundle budget, motion cost, web vitals | React best practices | measured baseline & comparison |
| 16 | design/16-gameplay-ux | shared session UI, per-game GDD branches, timers/votes/reveal/results | composition, product UX | separate functional game engine gates |
| 17 | design/17-recommendations | cold start/fallback/personalized and suggestion UX, RE-001 interface | UX, domain algorithm tests | no fake trends, RE-001 separately specified |
| 18 | design/18-final-regression | full flow and errors, visual baseline freeze | Playwright, guidelines | evidence and review, no merge without approval |

Branches 02–18 are planned, not created until the prerequisite gate passes. Gameplay and backend may be split into separate engineering branches independently after design contracts are stable. Database skill only in DB/RLS phase. Feature proposals, GDD and art decisions not in locked references remain provisional.

## Review card
- CR / owner / base revision / branch
- Source and reference lock
- Current observed behavior and severity
- Decision, alternatives, constraints, out of scope
- Skill source(s), exact rule and application; don't claim unexecuted scripts
- Files, visual evidence, test acceptance, regression, status
- Risks / unfinished work / user review needed
