# CR-D02 — Motion and interaction response

Base: verified CR-D01. References unchanged. Source: official Motion documentation https://motion.dev/docs/react-motion-config ; https://motion.dev/docs/react-use-reduced-motion ; https://motion.dev/docs/react-layout-animations. Consulted React best practices, composition patterns, frontend design and Playwright guidance already recorded in registry.

## Selected motion contract (provisional until reviewed)
- Page entry: 140ms opacity 0.84 → 1, no screen transform, exit overlap or navigation delay. Route key excludes search/filter edits; keep input focus and DOM stable. Root tab and fixed CTA remain independent of route motion.
- Root tab selection: shared pill geometry, 180ms, no icon bounce or glow; semantic aria-current from NavLink. Play remains sheet action.
- Sheet entry: existing 220ms / 26px offset, single ease curve, drag direct manipulation, distance 72px or velocity 650px/s. Close button, backdrop, Esc preserved; animated exit is deferred to overlay branch (no asynchronous native dialog trap).
- Touch/press: 100ms color/border/opacity response, never enlarge hitboxes by animation.
- Reduced motion: device OR app preference; explicit removal of decorative opacity/layout transitions; direct interaction remains functional.
- Rejected: page-wide x/y slide because transformed descendants rebase fixed actions, excessive spring/bounce, multiple concurrent page trees, blanket use of layout animations and forced motion. Motion is a state signal, not decoration.

## Verification
Unit: policy and duration budget. Browser: 320px/430px responsive paths; footer viewport anchoring, no route transform, search DOM continuity, system/app reduced motion persistence; existing nine viewport captures after settling. Real physical Telegram/device and subjective animation review still pending. No production gameplay changes. No new skill dependency installed.

## Evidence
Run #7 (50317616087): typecheck, 10 unit tests, build, 8 E2E PASS. Nine screenshots inspected against CR-D01; four exact JPEG matches, remaining five show retained layout and correct indicator/sheet state. Screenshots cannot prove subjective animation quality; responsive and reduced-motion behavior exercised by scripted tests. Artifact 17234194513. Review pending.
