# GAME-001 — Launch portfolio decision
Date: 2026-12-18 (Asia/Tashkent)
Status: DECIDED DIRECTION / GDD AND RELEASE GATES PENDING. Product owner requested selection of easy-to-add games that support organic distribution. Design references remain locked; prototype entries not approved as production games are not removed here.

## Selected portfolio and implementation sequence
All player counts below are proposed GDD parameters, not confirmed UI metadata. Names are working names. Original BIZBIR content, art and interfaces; no copying of existing commercial games or assets.

| ID | Game | Proposed players | Build difficulty (relative) | Growth loop | Release |
|---|---|---|---|---|---|
| G01 | Qaysi birini tanlaysan? | 2–10 | Low | Invite, simultaneous reveal, voluntary share, reply/rematch | R1 |
| G02 | Kim ko‘proq? | 3–10 | Low | Group invite, anonymous aggregate vote, rematch | R1 |
| G03 | Meni qanchalik bilasan? | 2 | Low | Asynchronous invite, guessing, private result, mutual rematch | R1 |
| G04 | Telepatiya | 2 | Low–medium | Matching words, repeat rounds, share a non-sensitive streak | R1 |
| G05 | Imposter | 3–10 | Medium | Group invite, hidden role, clue, vote, reveal, rematch | R1 flagship, gated |

Build order G01 → G02 → G03 → G04 → G05. Launch no fake catalog entries: release only games whose end-to-end gates pass. If G05 blocks release, pilot G01–G04 and label the scope accurately; never present Imposter as playable before readiness. No estimate of implementation duration until technical audit.

## Evidence and limitations
- Word impostor spread on TikTok in early 2026: https://blogs.tuni.fi/playlab/game-related-media/guess-betray-repeat-how-word-impostor-became-last-months-most-addictive-guessing-game/
- Representative word impostor app 10M+ cumulative downloads: https://play.google.com/store/apps/details?id=pt.cosmicode.imposter
- Party-choice / most-likely formats supported by a 1M+ cumulative-download party collection: https://play.google.com/store/apps/details?id=com.blincio.toz
- Pair quiz example 5M+ cumulative downloads: https://play.google.com/store/apps/details?hl=uz&id=macrostudios.howwelldoyouknowme
- Telepathy reported as popular on TikTok in October 2026: https://www.teenvogue.com/story/games-to-play-with-2-players-and-no-equipment
These are directional signals, not local active-user counts, current comparative rankings or proof of future virality.

## Why defer others
So‘zni tushuntir (existing Alias prototype): synchronous team timing and honest adjudication; GDD later. Sonni top: ambiguous questions and moderation; optional R2. Bilimlar jangi: verified question bank and anti-cheat; R2. Chiz va top: realtime canvas and moderation; R2. Mafia: richer role/phase engine and reconnection; R3 despite observed Telegram demand. Chess: established demand but weak differentiated social share loop for initial release, separate R3. All existing prototype references retained until controlled implementation decision.

## Shared algorithm-first primitives
Server-authoritative room/session/membership (authenticated Telegram user); invitation token bound to room with expiry/revocation; idempotent submission; round lifecycle; deadline; sealed answers until reveal; anonymous group aggregates; fair voting/score; reconnect/resume; replay; curated content selection with no-repeat; optional explicit-share result (no private responses, names or identifiers by default); rate limits; blocking/reporting. No LLM runtime dependency, no audio/video, no open random/ranked lobby before demand and moderation readiness.
G01: A/B selection and reveal, no winner claim. G02: one vote per eligible participant; ties displayed; avoid humiliating prompts. G03: creator answers, invitee guesses, exact option matching, score based on answered eligible items; not a relationship diagnosis. G04: simultaneous typed words, normalized exact equality with GDD-defined Uzbek apostrophe/case rules; no invented semantic scoring. G05: server-side hidden-role allocation, clue submission, anonymous vote, tie rules, reveal; secrets never sent to other clients before reveal.

## Organic distribution
Invite loop: creator → explicit Telegram share → actual unique invitee joins → participates → completes → starts another session.
External: completion → optional privacy-safe result card → shared publicly/directly by user → attributable link → first meaningful play.
Measure different users, not repeated/self invites. Define metrics: unique eligible invitees / unique inviters; invited join conversion (joined unique invitees / attributable unique link openers); completion rate (valid completed sessions / started sessions); D7 repeat (activated users completing another game on days 1–7 / activated users with fully observed window); external activation per completed session (distinct new users who complete first game via result referral / completed sessions). Dedupe referral, exclude demo/test/bot activity; zero denominators reported as unavailable. Baseline first; no guaranteed viral coefficient or invented targets. User consent, privacy, no forced or auto-sent messages. Recommendation RE-001 stays separate.

## Gates and next work
Before UI/catalog changes: G01–G05 each needs GDD, explicit state machine, authoritative scoring/ties, content policy, data/events, UX map, eligibility, error handling and tests. Prioritize shared session contract then G01 vertical slice: create → invite → join → answer → reveal → replay, across two authenticated users, reconnect/idempotency/expired link checks, privacy and screenshot gates. Suggested branches: product/g01-gdd → engine/session-core → games/g01-choice → games/g02-vote → games/g03-know → games/g04-telepathy → games/g05-imposter. Reconcile D06 catalog against approved GDD and engine readiness, preserving approved Home visual and mode selector. Existing draft PRs/main unchanged. Draft review required; no implementation passes claimed.
