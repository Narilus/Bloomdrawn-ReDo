# Handoff — Deepseek branch (24 Dec 2026)

This is the current-session handoff. `HANDOVER.md` is the original 18 Oct background and history; once you have read it, `CLAUDE.md`, `PLAN.md`, `DECISIONS.md` and `docs/DESIGN.md` are the working files.

## State

- **Branch:** `Deepseek`, clean and level with `origin/Deepseek`; enemy inspection landed in `8f34a67` (check `git log -1` for the current HEAD after the handoff/docs commits). `main` is release 0.2.0 at `21c76f7` and stays untouched until the owner merges. Commit and push only to `Deepseek`.
- **Never commit or edit:** the untracked `.opencode/` (local agents/config) and `art/concepts/` (owner's concepts). Everything else in the tree is tracked.
- **Last verified:** `npm run check` — 108 files, 1,112 tests; `npm run build`; `npm run e2e` — 40/40. GitHub Actions `Check` runs `npm ci`, `npm run check`, `npm run build` on pushes and PRs.
- **Machine:** Windows 11, PowerShell, Node 26. `ffmpeg` is not on `PATH`; `npm run art -- pick ...` needs `C:\Program Files\HakuNeko Desktop` prepended to `PATH` (that build has libwebp).

## What `Deepseek` adds over 0.2.0

All accepted by the owner except the new Profile Shop tabs and enemy inspection, which he approved as features but has not yet checked in play.

| Commit | Change |
| --- | --- |
| `3270be3` | Combat log from engine events (accepted 24 Dec) |
| `b3c7ccc` | Run variety: four run-scoped Curses and combat-scoped Gnawing Doubt (`inflictCurse`), Camp Rest/Purge/Vigil, Shop card removal, 8 relics, 4 Events |
| `d840fe2` | Camp panel uses Event-style choice buttons; Gnawing Doubt formula text fixed |
| `4d26cd5`, `9bea86d` | Curse art briefs/prompts and the owner's picks (Hollow Ache 01, Trembling Hand 02, Blood Bloom 01, Sapping Knot 01, Gnawing Doubt 02) |
| `91f395f` | Art tooling (`prompt`, `import`, Codex lookup via `CODEX_BIN`/PATH/Windows default) and CI Check workflow (accepted) |
| `9ed2f90` | Profile Shop EXP and Materials tabs bought with Ducats (Memories 40/200/800, Domain material 500 — placeholders), beside Character dupes for Pollen |
| `4865483` | Fixed the run's card-reward pool: it held only 12 cards, so 28 reward cards of the 14 newer characters were never offered; now all 36 character reward cards + 4 Domain generic cards, with an invariant test (starter golden replay unchanged). Also `C` → `P` labels in the SSR Selector UI and Inventory pull-source copy |
| `6891d50` | DESIGN.md drift audit: corrected DESIGN against the built game and aligned ARCHITECTURE, README, CLAUDE, DECISIONS and PLAN |
| `8f34a67` | Enemy inspection: clicking an enemy's plate or sprite in combat opens a small window with its description and live moveset (Bosses: each HP bar, phase and Rouse); 61 enemy descriptions; `previewIntentDef`, `enemyInfo.ts`, `EnemyInfoPanel`; tests and e2e |
| `1201a7d`, `d44a8f2`, `0bb1948` | Decision/acceptance records and the branch plan |

## Owner decisions still in force (24 Dec)

Read `DECISIONS.md` (tail) and the `Deepseek branch plan` in `PLAN.md` for the full list. The ones easiest to get wrong:

- `main` is not touched until the owner merges. Small commits; `npm run check` green before each commit.
- No dedicated tutorial / "Learn to play"; no Bestiary or Archive.
- Audio round 2 is skipped; footsteps/map steps are dropped. An OST is wanted once the owner finds a source (map/fight/Boss tracks, a Music slider, licence updates).
- Skill levels are deferred, documented as designed but not built.
- Enemy inspection is built (24 Dec, `8f34a67`): click an enemy's plate or sprite in combat for a small window with its description and live moveset; Close, Escape or an outside click dismisses it and the hand waits while it is open. It awaits the owner's look.
- Combat-scoped Curses are engine-ready (`inflictCurse`, Gnawing Doubt) but **no live enemy uses them yet**. Ask the owner before assigning one.
- Run-variety and Shop-wares numbers are placeholders for balance; the reward-pool fix has not been labbed.
- Curses: ownerless, front member is actor/owner/trigger source; Events are the only run-Curse source for now.
- Design numbers stay the owner's call; feel is signed off only by the owner playing.

## Next steps

The next feature is the owner's choice. Candidates on the branch plan: OST (needs the owner's source first) and skill levels (deferred). Do not start an unrequested feature.

Worth mentioning to the owner when relevant:

- Enemy inspection (`npm run dev`, then a fight such as `/?enemies=enemy.bloom-rib-hound` or a Boss such as `/?enemies=enemy.hollow-abbess`) awaits his look; the 61 enemy descriptions are new prose for his review too.
- The new Profile Shop tabs (`npm run dev` → Shop → EXP / Materials) have not had a play check.
- The reward-card pool now adds 28 cards to offers for parties with newer characters and has not been labbed; run `npm run lab` / `npm run lab:run` if a balance report is asked for.
- Small follow-ups only when their area is touched: a "where to change what" map in `docs/ARCHITECTURE.md`; durable review screenshots under `art/cut/`; splitting large UI files only as part of feature work.

## Working notes

- Read `CLAUDE.md` first; its **Known traps** list has the pitfalls that have actually bitten (Pixi teardown, hand fan, test-editing, `codex exec` stdin, `pkill -f`, `git checkout --` on tests, etc.).
- Architecture: `src/engine` is pure and content-free; `src/game` may not import content; UI shows engine previews; state is plain JSON; randomness only from named seeded streams.
- Delegate implementation to the **builder** subagent with a self-contained brief; review the diff, run the checks yourself, then commit. Keep owner questions grouped and only for real design/number/feel calls.
- Dev URLs: `npm run dev` then `/?seed=7&seen=all&obols=200` starts board 7 with the fog lifted and 200 Obols (handy for Shops, Camps, Events); `?clock=N`, `?enemies=`, `?relics=` also exist in dev builds.
- Full e2e can show timing flakes in pre-existing specs under parallel load; rerun the spec alone before treating it as a failure.

## Prompt for a fresh session

Paste this into the new session:

```text
You are taking over Bloomdrawn in D:\Dev\Projects\Bloomdrawn-ReDo-clone (Windows, PowerShell) on branch Deepseek. Read, in order: CLAUDE.md, HANDOFF.md, PLAN.md (especially "Deepseek branch plan" and "Current task"), the tail of DECISIONS.md, and skim docs/DESIGN.md and docs/ARCHITECTURE.md.

State: Deepseek is clean and level with origin/Deepseek (check `git log -1`; enemy inspection landed in 8f34a67). main is release 0.2.0 at 21c76f7 and stays untouched until the owner merges; commit and push only to Deepseek, with small commits and green checks. Never commit or edit the untracked .opencode/ or art/concepts/. Last verified: npm run check (108 files, 1,112 tests), npm run build, npm run e2e (40/40).

What is done on Deepseek: combat log, run variety (Curses, Camp services, Shop card removal, relic/Event wave, Curse card art), art tooling and CI, Profile Shop EXP and Materials tabs for Ducats, the reward-card pool fix, the DESIGN.md drift audit, and enemy inspection (click an enemy's plate or sprite for its description and moveset). All are accepted by the owner except the new Profile Shop tabs and enemy inspection, which he has not yet play-checked. See HANDOFF.md and `git log main..Deepseek` for commit detail.

The project rules in CLAUDE.md are binding: engine pure and content-free, content is data, UI shows engine previews, never weaken or skip tests, no acceptance harnesses or agent-run feel tests, hardening is bounded to bugs actually found, and the owner alone signs off feel and open design questions. Ask him when a real design, number or feel call is open; do not invent rules.

Next steps: the owner chooses what is next. Candidates are an OST once he finds a source or revisiting deferred skill levels. Do not start either until he says so. Open threads to remember: enemy inspection and the new Shop tabs await the owner's look; combat-scoped Curses have no live enemy using inflictCurse yet; Shop wares prices and run-variety numbers are placeholders; the reward-pool fix has not been labbed.

Start by checking git status and giving the owner a short status summary, then ask what he wants to work on. For implementation, delegate to the builder subagent with a self-contained brief, review its changes yourself, run the checks, commit to Deepseek and push when green.
```
