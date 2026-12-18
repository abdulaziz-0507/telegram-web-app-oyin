# Skill discovery registry — initial shortlist

Method: vercel-labs/skills find-skills instructions and skills.sh directory search. CLI installation/execution is not verified; initial candidates are discovery-only until reviewed. Do not treat download counts, ratings or search snippets as security guarantees. Read full SKILL.md, dependency/reference files, and source license, pin a commit, audit and run a controlled benchmark before use.

| Skill | Repository | Target | Status |
|---|---|---|---|
| frontend-design | anthropics/skills | Premium original design direction, refinement | SOURCE REVIEWED / APPLIED STATIC |
| ui-ux-pro-max | nextlevelbuilder/ui-ux-pro-max-skill | Mobile UX audit and design system, do not override reference locks | PARTIAL STATIC FALLBACK |
| web-design-guidelines | vercel-labs/agent-skills | Accessibility and UI code audit | SOURCE REVIEWED / APPLIED STATIC |
| vercel-react-best-practices | vercel-labs/agent-skills | React performance and code review | SOURCE REVIEWED / APPLIED STATIC |
| vercel-composition-patterns | vercel-labs/agent-skills | Reusable composition and state architecture | SOURCE REVIEWED / APPLIED STATIC |
| playwright-cli | microsoft/playwright-cli | Browser flow and visual regression review | SOURCE REVIEWED; TEST RUNNER CI EXECUTED; interactive CLI not run |
| supabase-postgres-best-practices | supabase/agent-skills | PostgreSQL, RLS and schema | DISCOVERED |

| Motion official docs | motion.dev | MotionConfig, useReducedMotion, layout animation | CONSULTED / APPLIED; D02 CI PASS |

Source: https://github.com/vercel-labs/skills/blob/main/skills/find-skills/SKILL.md

## Discovery commands for a controlled local environment
```sh
npx skills find frontend design mobile
npx skills find react performance composition
npx skills find motion animation
npx skills find playwright browser testing
npx skills find supabase postgres rls
```

Search results are not automatically installed. Motion uses official documentation initially; a third-party motion skill is not selected until verified.
