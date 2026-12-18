# CR-D01 — Navigation contract

Base: design/00-governance. Locked Home v0.3, five tabs, contextual catalog, mode selector, task footer. Evidence: CR-003 screenshot run 50315985919. Root-only navigation already visually passed; internal back targets and route focus were not consistent.

## Decisions
- NAV-001: five stable root tabs: Home, Games, Play (sheet action, never a route), Rank, Profile. Context catalog/details/room/match/result use task navigation. No new visual chrome.
- NAV-002: contextual URL query is source of truth for filter/search. Retain the validated in-app origin in router state, including query, and propagate through details → room settings/match preview → back. Home card returns Home. A context catalog selected from Profile/Rank/Browse returns to its source. Direct URL has a deterministic local fallback. Reject external or unrecognized destinations. Lobby back deliberately returns Home (avoids duplicate creation and leaves persisted local room).
- NAV-003: on actual screen change, scroll to top and focus main without moving scroll. Search/filter edits preserve focus and do not reset screen. Browser history remains native; do not blindly navigate(-1) for direct links.
- Alternatives rejected: global navigation stack (unneeded duplicate state), fixed back-to-Home (context loss), catch-all history back (unsafe deep-link behavior), putting Play in route stack (violates reference).

## Scope
No layout, color, typography, animations, game mechanics, GDD metadata, Telegram BackButton or backend modifications. Route transitions and motion tokens belong to CR-D02. Scroll-position restoration for history POP is intentionally deferred; only query and entry context are guaranteed.

## Skills applied
- Vercel React best practices: derive route state directly from URL, no duplicated UI state.
- Composition patterns: explicit pure presentation contract; reusable GameCard/GameRow and PageHeader navigation state.
- Web design guidelines: real links/buttons, reliable focus, no URL/input reset.
- Playwright (test reference): semantic role-based navigation regression, direct links, search and focus. No CLI interactive session claim.
- Source and license inspection recorded in docs/SKILL_APPLICATION_LOG.md. UX Pro Max scripts not executed. No additional imported skill dependency.

## Acceptance
- Unit: root/task/Play contract, origin propagation, unsafe return path rejection, deep-link fallback.
- Browser: filtered browse → details → setup → back retains search; Home card returns Home; Profile → contextual catalog → filtered detail → back → Profile; direct link fallback.
- Existing 9-screen capture flow and regression tests remain unchanged. Compare screenshots against CR-003 after CI.
- No merge before review and CI. Physical Telegram back behavior, assistive-tech review and 320/430 screenshot sweep remain separately planned.

## Verification
Run #6 (50317073384): npm install, typecheck, 8 unit tests, production build, 6 browser tests PASS. Nine screenshots captured. Seven exact JPEG matches against CR-003; two reviewed visually (sheet frame offset and focus capture). No layout regression identified. Artifact 17234594725. Draft review pending; no merge.
