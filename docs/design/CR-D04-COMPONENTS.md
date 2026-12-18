# CR-D04 — reusable control contracts

Goal: actual UI components, not a visual rebuild. Base: D03 (verified semantic token migration). Preserve visual variants and action copy. Sources: Vercel composition patterns explicit variants/avoid boolean props, React best practices, frontend-design and web guidelines; UI/UX Pro Max touch and focus rules (static guidance).

## Selected decisions
- Button and ActionLink are separate semantic contracts: actions are buttons; navigation is a Link. Explicit primary/secondary/compact/text variant instead of boolean flags. Default button type=button avoids accidental form submits; room form still submits explicitly.
- IconButton and IconLink require an accessible label; no icon-only unnamed affordance. ToggleChip uses native button plus aria-pressed, not a fake radio or div. Field wraps native input/select with real label.
- States: active, hover on real hover-capable input only, disabled via native button, focus-visible inside clipped lists/chips; no purely decorative hover on non-interactive participant rows. Pending/error components are deferred to D10 and only rendered from actual operation state.
- Keep existing card, section, sheet, game art, row and empty-state components. Do not force unrelated styling through a polymorphic component or create a second route for a component showcase.
- No new dependency, no product feature, no art/palette/radius change. All controls remain token-driven; compact variant exists only for existing controls.

## Acceptance
Native semantics/labels and type, keyboard focus/pressed chips, disabled room capacity and form submit behavior; existing 9 screenshots and 320/390/430 checks. Reference-preserving normal-state geometry; keyboard focus and touch hover differences intentional. Physical device and AT review still pending.

## Evidence
Run 50319180630: typecheck/build, 10 unit and 10 E2E PASS. All nine JPEGs byte-identical to D03, role/type/keyboard focus/pressed control and full-room disabled test passed. Artifact 17237400660. Review pending; no merge. Component-specific pending and error handling intentionally deferred to real-state D10.
