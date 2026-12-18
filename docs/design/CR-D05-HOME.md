# CR-D05 — Home visual and state refinement

Base: verified D04. Reference: approved Home v0.3 and frozen HTML, current screenshot run 50319180630. Current problem: tall background-image cards bury original artwork and unapproved player/duration data wraps in a small card. Active room used oldest matching local room; demo history could imply personalization.

## Decisions
- Retain black canvas, white Start CTA, avatar, two mode shortcuts, five-tab navigation, and approved section hierarchy. Three-mode summary under CTA follows reference and exposes the third mode without opening sheet.
- Compact 2×2 recommendation cards, left text/right original art, horizontal scrim, tinted only using locked charcoal surface. Category labels replace provisional player/duration metrics on Home; no new game rules or fabricated metrics. Existing artwork remains simplified until dedicated D12.
- Only latest existing room: started first, newest waiting second. Initials derived from actual local participant records, explicit count and local label; no fake presence or portrait.
- Existing stored results only, most recent first, no fabricated rating delta. Demo results explicitly labeled and excluded from personalization signal. Existing editorial cold-start and simple history recommendation algorithm untouched (not RE-001).
- No active/history placeholder blocks if no data, no ornamental badges. Cold and returning state use same structure. No change to catalog, details, game engines, Telegram auth, or production data.

## Skill application
Frontend-design: purposeful compact composition and distinct art, not generic cards. UI/UX Pro Max static rules: hierarchy, readability, touch and responsive reflow. React: derived pure Home state, no effect sync. Composition: scoped HomeGameCard/ActiveRoomCard/ResultRow, no global variant side effects. Web guidelines: semantic links/labels, no fake statistics. Playwright: 320/390/430 and real rendered cold/returning test fixture states.

## Gate
- Unit deterministic room priority/history/date/selection; browser fresh and returning states; no numeric provisional card metadata; 3 widths; Home route and actions; compare all nine screens, allowing deliberate Home/selector-background changes; inspect returning fixture screenshot and narrow/wide.
- Fixtures are local and intentionally demo-only. Actual artwork fidelity, GDD and live production data remain separate gates.

## Verification
CI run 50320096348 (code commit 49e53463ad5baac2a50e059f96aa0878f79b1026): typecheck, 13 unit tests, production build, 12 E2E tests PASS. Artifact 17237465934. Inspected Home 390/320/430, returning demo fixture and selector (Home background changed as expected). The seven non-Home/context screenshots are byte-identical to D04. Returning full-page capture displays the fixed tab bar at its original viewport position: content below it belongs to scrollable area. Actual Telegram-device and assistive-tech QA pending; artwork and live data are not upgraded here. Review pending.
