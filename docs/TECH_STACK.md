# Technical stack — ADR-001 (provisional selection)

## Client
| Technology | Purpose |
|---|---|
| React 19 + TypeScript strict | Typed reusable screens and domain contracts |
| Vite 8 | Mobile-first SPA, no SSR needed for initial Telegram Mini App |
| Tailwind CSS 4 + CSS tokens | Utility styling without replacing BIZBIR's visual identity |
| Motion for React | Sheet, navigation, interaction transitions; reduced motion |
| React Router | Explicit route contracts; context preserved by domain state |
| Zustand | Local client state; versioned persistence with scoped slices |
| Zod | Runtime validation at boundaries |
| Lucide React | Consistent original UI icon selection |
| chess.js | Standard chess rules; replace invalid pseudo-move prototype |
| Vitest + Playwright | Unit, integration and browser QA |

No dependency installation or peer compatibility verification has been executed yet. Package ranges are initial candidates, not a locked bill of materials. Pin via package-lock.json after installation and successful tests. Do not install additional UI animation frameworks by default.

## Planned production integration (not installed)
Supabase/PostgreSQL for persistence and RLS; server-side transactional game rules, secure Telegram initData verification, private realtime event distribution, and grammY bot. Vercel hosting candidate. Auth/realtime architecture requires a PoC; never trust client result, hidden role, host rights, or rating. A standalone authoritative realtime server is an option if load/latency testing requires it.

## Why Vite over Next.js for this stage
The prior Next.js suggestion is not frozen. Vite is selected for a compact client SPA foundation and low initial complexity; revisit if public SEO or server-rendering requirements emerge. No claim that the frozen HTML has been migrated.

## Motion contract
Animate only transform/opacity where practicable. 150–250 ms interaction defaults as a provisional design choice. Respect reduced motion; do not animate game clocks, create fake device chrome, or block actions during transitions. Verify real mobile performance and safe-area behavior.

## References
- https://vite.dev/releases
- https://motion.dev/docs/react-installation
- https://github.com/jhlywa/chess.js
- https://core.telegram.org/bots/webapps
