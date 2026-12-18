# BIZBIR

Telegram Mini App for social gaming in Uzbekistan.

## Status
- Frozen v0.1 baseline: [original HTML](prototype/bizbir_interactive_product_prototype_v0_1.html).
- React discovery and room vertical slice: Home, catalog, details, mode selector, local room setup/lobby, profile/history and empty leaderboard. Remaining game and matchmaking flows are not migrated.
- No real Telegram authentication, online multiplayer, production database or payments.

## Development
Node.js 24 LTS recommended (Vite 8 requirement must be checked when installing).

```sh
npm install
npm run dev
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Dependency installation, lockfile generation, build and tests (including Playwright screenshots) have not been run in this environment. Generate and commit package-lock.json after installation and verification. Do not deploy the shell as a completed product.

See [stack decisions](docs/TECH_STACK.md), [skill registry](docs/SKILL_REGISTRY.md), [development checkpoint](docs/CHECKPOINT.md) and [AGENTS.md](AGENTS.md).
