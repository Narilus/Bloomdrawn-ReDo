# Handoff — Bloomdrawn (rewritten 24 Dec 2026)

This is the current-session handoff; `CLAUDE.md`, `PLAN.md`, `DECISIONS.md` and `docs/DESIGN.md` are the working files. The **Background** section at the bottom is the one-time history from the 18 Oct handover: carry it over whenever this file is rewritten.

## State

- **Branches:** `main` carries the merged `Deepseek` work and the prepared release: on 24 Dec `main` fast-forwarded from `21c76f7` (release 0.2.0, tag `v0.2.0` on `51c05ed`) to `26f1bf7`, then got the `Prepare release 0.3.0: changelog and version` commit with the lightweight tag `v0.3.0` on it (check `git log -1` and `git tag --points-at HEAD`); all pushed to `origin/main`. `Deepseek` is kept at `26f1bf7` (the merge point), behind `main`.
- **Release 0.3.0 is prepared, not yet built or published:** `CHANGELOG.md` holds the 0.3.0 entry, `desktop/package.json` is `0.3.0`, `v0.3.0` is pushed. The packages are the owner's to build on his Linux machine; no GitHub release exists for it yet.
- **Never commit or edit:** the untracked `.opencode/` (local agents/config) and `art/concepts/` (owner's concepts). Everything else in the tree is tracked.
- **Last verified (24 Dec):** `npm run check` — 108 files, 1,112 tests (at `2c9aaee`, before the release-prep edits); `npm run e2e` — 40/40 (39 passed in the parallel run; `resume.spec.ts:71` flaked under load and passed alone, 3/3); `npm run build` last ran before the final docs commits. GitHub Actions `Check` runs `npm ci`, `npm run check`, `npm run build` on pushes and PRs.
- **Machine:** Windows 11, PowerShell, Node 26. `ffmpeg` is not on `PATH`; `npm run art -- pick ...` needs `C:\Program Files\HakuNeko Desktop` prepended to `PATH` (that build has libwebp). **WSL is not installed here**, and the Electron packages are built on Linux: the owner syncs the repo on his Linux machine and packages there. This machine tests the packaged Windows `.exe` and creates the GitHub release.

## Your job this session (owner, 24 Dec)

Finish release 0.3.0. The merge, the release commit and the tag are done; what is left is the owner's Linux package build, testing the Windows `.exe` here, drafting the GitHub release, and recording the publication after the owner publishes.

1. **Check state.** `git status` (on `main`), `git log -1`, `git tag --points-at HEAD` (should say `v0.3.0`), `ls release` and `gh release list`. If `release/` has no 0.3.0 builds, the owner has not packaged yet: ask him for the files and do not try `npm run package` here (the Linux targets need his Linux machine).
2. **Get the files.** The owner syncs `main` on his Linux machine, runs `npm run e2e:desktop` and then `npm run package` there, and gets `release/Bloomdrawn-0.3.0-win-x64.exe` and `release/Bloomdrawn-0.3.0-linux-x86_64.AppImage` (`electron-builder` makes the Windows portable `.exe` on Linux without Wine). He tests the AppImage there; the Windows `.exe` comes to this machine (ask where he put it, or copy it into `release/`). He may upload it to the GitHub draft himself.
3. **Test the Windows `.exe` here.** `$env:BLOOMDRAWN_APP = 'release\Bloomdrawn-0.3.0-win-x64.exe'; npm run e2e:desktop`, and check that a 0.2.0 save still opens in it.
4. **GitHub draft release** (if the owner has not already created it). `gh release create v0.3.0 --draft --title "Bloomdrawn 0.3.0" --notes-file <file>` and attach the two files. Copy the shape of 0.2.0's body (`gh release view v0.2.0`): one-line intro, a section per feature (the `CHANGELOG.md` 0.3.0 entry is the source), **Downloads** (Windows `.exe` and Linux AppImage file names and how to run them), **Before you play** (Updating from 0.2.0: close the old version; the save stays in the user folder, back it up with Export in Options first; Windows SmartScreen "More info" → "Run anyway"; saves in `%APPDATA%\Bloomdrawn` and `~/.config/Bloomdrawn`; F11), and **Content warnings** linking the README.
   The owner reviews the release prose, tests on Windows and publishes himself. Do not publish for him.
5. **If the owner asks for a change before publication.** Edit `CHANGELOG.md` (or the version) in place. The tag has never been published, so if it has to move, re-tag `v0.3.0` on the new commit and push the tag with `--force` only after he agrees.
6. **After he publishes.** Commit `Release 0.3.0 is published (owner, <date>)`, changing the `CHANGELOG.md` date to the publication day (as `21c76f7` changed 22 Dec to 23 Dec), adding the `DECISIONS.md` line ("Release 0.3.0 (owner, <date>): his test on Windows passed, ... and he published it on GitHub") and updating the `PLAN.md` release note; push `main` (and fast-forward `Deepseek` to `main`, or leave it).

## What 0.3.0 adds over 0.2.0 (release notes material; the `CHANGELOG.md` entry is written from it)

All accepted by the owner except the Profile Shop tabs, which he approved as a feature but has not play-checked; remind him before he publishes.

| Commit | Change |
| --- | --- |
| `3270be3` | Combat log from engine events (accepted 24 Dec) |
| `b3c7ccc` | Run variety: four run-scoped Curses and combat-scoped Gnawing Doubt (`inflictCurse`), Camp Rest/Purge/Vigil, Shop card removal, 8 relics, 4 Events |
| `d840fe2` | Camp panel uses Event-style choice buttons; Gnawing Doubt formula text fixed |
| `4d26cd5`, `9bea86d` | Curse art briefs/prompts and the owner's picks (Hollow Ache 01, Trembling Hand 02, Blood Bloom 01, Sapping Knot 01, Gnawing Doubt 02) |
| `91f395f` | Art tooling (`prompt`, `import`, Codex lookup via `CODEX_BIN`/PATH/Windows default) and CI Check workflow (accepted) |
| `9ed2f90` | Profile Shop EXP and Materials tabs bought with Ducats (Memories 40/200/800, Domain material 500 — placeholders), beside Character dupes for Pollen |
| `4865483` | Fixed the run's card-reward pool: it held only 12 cards, so 28 reward cards of the 14 newer characters were never offered; now all 36 character reward cards + 4 Domain generic cards, with an invariant test (starter golden replay unchanged); labbed 24 Dec (`docs/notes/run-variety.md` §10, no number changes). Also `C` → `P` labels in the SSR Selector UI and Inventory pull-source copy |
| `6891d50` | DESIGN.md drift audit: corrected DESIGN against the built game and aligned ARCHITECTURE, README, CLAUDE, DECISIONS and PLAN |
| `8f34a67` | Enemy inspection: clicking an enemy's plate or sprite in combat opens a small window with its description and live moveset (Bosses: each HP bar, phase and Rouse); 61 enemy descriptions; `previewIntentDef`, `enemyInfo.ts`, `EnemyInfoPanel`; tests and e2e (accepted 24 Dec) |
| `c0c615b` | Lab report for the reward-card pool fix (`docs/notes/run-variety.md` §10); no numbers changed |
| `1201a7d`, `d44a8f2`, `0bb1948` | Decision/acceptance records and the branch plan |

**Player-facing, for the changelog:**

- **Combat log:** a collapsed **Log** button in combat opens a panel of everything that happened, with All, Cards, Damage, Statuses & resources and Enemies filters; Escape closes it only while it is open. A resumed fight starts its log with the next command.
- **Run variety:**
  - Four run-scoped Curses reachable from Events: Hollow Ache, Trembling Hand, Blood Bloom, Sapping Knot. (Gnawing Doubt, a combat-scoped Curse, is engine-ready; no enemy gives it yet.)
  - Camps offer **Purge** (remove one Curse) and **Vigil** (every member gains 25 ultimate charge) beside **Rest** (30% of max HP).
  - Shops sell a once-per-Shop card removal for 45 Obols (any run-deck card except Symptoms).
  - Eight new relics: Tallow Candle, Wandering Thread, Knotted Cord, Ashen Pin, Thorned Crown, Beaded Abacus, Red Thread, Overfilled Vial.
  - Four new Events: The Gilded Wound, The Kind Nurse, The Hound's Collar, The Empty Shrine.
- **Profile Shop wares:** EXP and Materials tabs, where Ducats buy Memories (Faint 40, Clear 200, Vivid 800) and each Domain's ascension material (500), beside Character dupes for Pollen.
- **Enemy inspection:** click an enemy's plate or its sprite in a fight for a small window with its description and moveset, using the live numbers; a Boss lists each HP bar, later phases under their names and its Rouse. Close, Escape or a click outside dismisses it; the hand waits while it is open.
- **Fixed:**
  - The run's card rewards offered only the starter four's cards and the four Domain generics; the reward cards of the other fourteen characters now appear (a party with newer members gets its own cards offered).
  - The SSR Selector showed the old `C` labels; they are now `P` (Potential).
  - Inventory's pull-source text no longer mentions milestones.
  - Ringmaster's "Toll the House" now shows its Mana debt on its intent plate instead of nothing.

**Internal only, not for the changelog:** art tooling (`prompt` and `import` commands, Codex lookup), `.github/workflows/check.yml`, the DESIGN drift audit, and the lab reports.

## Owner decisions still in force (24 Dec)

Read `DECISIONS.md` (tail) and the `Deepseek branch plan` in `PLAN.md` for the full list (the branch is merged; the plan table now tracks release 0.3.0). The ones easiest to get wrong:

- Small commits; `npm run check` green before each commit. Push when green. The owner publishes GitHub releases himself.
- No dedicated tutorial / "Learn to play"; no Bestiary or Archive.
- Audio round 2 is skipped; footsteps/map steps are dropped. An OST is wanted once the owner finds a source (map/fight/Boss tracks, a Music slider, licence updates).
- Skill levels are deferred, documented as designed but not built.
- Enemy inspection is built and accepted (24 Dec, `8f34a67`); the 61 enemy descriptions are kept as written.
- Combat-scoped Curses are engine-ready (`inflictCurse`, Gnawing Doubt) but **no live enemy uses them yet**. Ask the owner before assigning one.
- Run-variety and Shop-wares numbers are placeholders for balance. The reward-pool fix was labbed 24 Dec (`docs/notes/run-variety.md` §10): offers now include newer characters' cards, the shifts are inside noise and no number was changed.
- Curses: ownerless, front member is actor/owner/trigger source; Events are the only run-Curse source for now.
- Design numbers stay the owner's call; feel is signed off only by the owner playing.

## For after the release

The next feature is the owner's choice. Candidates on the branch plan: OST (needs the owner's source first) and skill levels (deferred). Do not start an unrequested feature.

Worth mentioning to the owner when relevant:

- The Profile Shop tabs (`npm run dev` → Shop → EXP / Materials) have still not had a play check.
- Small follow-ups only when their area is touched: a "where to change what" map in `docs/ARCHITECTURE.md`; durable review screenshots under `art/cut/`; splitting large UI files only as part of feature work.

## Working notes

- Read `CLAUDE.md` first; its **Known traps** list has the pitfalls that have actually bitten (Pixi teardown, hand fan, test-editing, `codex exec` stdin, `pkill -f`, `git checkout --` on tests, `npm run check ...; git commit` with `;` instead of `&&`, etc.).
- Architecture: `src/engine` is pure and content-free; `src/game` may not import content; UI shows engine previews; state is plain JSON; randomness only from named seeded streams.
- Delegate implementation to the **builder** subagent with a self-contained brief; review the diff, run the checks yourself, then commit. Keep owner questions grouped and only for real design/number/feel calls.
- Dev URLs: `npm run dev` then `/?seed=7&seen=all&obols=200` starts board 7 with the fog lifted and 200 Obols (handy for Shops, Camps, Events); `?clock=N`, `?enemies=`, `?relics=` also exist in dev builds.
- Full e2e can show timing flakes in pre-existing specs under parallel load; rerun the spec alone before treating it as a failure.

## Prompt for a fresh session

Paste this into the new session:

```text
You are taking over Bloomdrawn in D:\Dev\Projects\Bloomdrawn-ReDo-clone (Windows, PowerShell). Read, in order: CLAUDE.md, HANDOFF.md, PLAN.md (especially "Current task" and "Deepseek branch plan"), the tail of DECISIONS.md, CHANGELOG.md, and skim docs/DESIGN.md and docs/ARCHITECTURE.md.

State: main carries the merged Deepseek work and the prepared 0.3.0 release — CHANGELOG.md has the 0.3.0 entry, desktop/package.json is 0.3.0, and the lightweight tag v0.3.0 sits on the "Prepare release 0.3.0: changelog and version" commit (check git log -1 and git tag --points-at HEAD); all pushed to origin/main. The Deepseek branch is kept at 26f1bf7 (the merge point). Never commit or edit the untracked .opencode/ or art/concepts/. Last verified: npm run check (108 files, 1,112 tests), npm run e2e (40/40). The machine is Windows 11 with no WSL: the owner builds the Electron packages on his Linux machine.

Your job this session (owner, 24 Dec): finish release 0.3.0. The merge, release commit and tag are done; HANDOFF.md has the full steps; in short:
1. Check state: git status on main, git log -1, git tag --points-at HEAD (v0.3.0), ls release, gh release list. If release/ has no 0.3.0 builds, ask the owner for them; do not run npm run package here.
2. Get the files from the owner: he syncs main on his Linux machine and runs npm run e2e:desktop then npm run package there, giving release/Bloomdrawn-0.3.0-win-x64.exe and release/Bloomdrawn-0.3.0-linux-x86_64.AppImage. He tests the AppImage there; the Windows .exe comes to this machine.
3. Test the Windows .exe here: $env:BLOOMDRAWN_APP = 'release\Bloomdrawn-0.3.0-win-x64.exe'; npm run e2e:desktop, and check a 0.2.0 save still opens.
4. Create the GitHub draft release "Bloomdrawn 0.3.0" for tag v0.3.0 (unless the owner already has) with both assets and a body shaped like 0.2.0's (gh release view v0.2.0): intro, a section per feature from the CHANGELOG 0.3.0 entry, Downloads, Before you play, Content warnings. The owner reviews the prose, tests on Windows and publishes himself; do not publish for him.
5. If he asks for a change before publication, edit in place; moving v0.3.0 needs his nod (it has never been published), then re-tag and push the tag with --force.
6. After he publishes, commit "Release 0.3.0 is published (owner, <date>)" updating the CHANGELOG date (as 21c76f7 did), DECISIONS.md and PLAN.md, then push main (and fast-forward Deepseek to main, or leave it).

The project rules in CLAUDE.md are binding: engine pure and content-free, content is data, UI shows engine previews, never weaken or skip tests, no acceptance harnesses or agent-run feel tests, hardening is bounded to bugs actually found, and the owner alone signs off feel and open design questions. Ask him about the release prose and any change to the version or tag. The Linux build is his to make: wait for his .exe.

What 0.3.0 adds over 0.2.0 (release notes material): combat log (collapsed Log toggle, filter chips, readable lines); run variety (four run-scoped Curses from Events: Hollow Ache, Trembling Hand, Blood Bloom, Sapping Knot; Camp services Rest 30% HP / Purge a Curse / Vigil +25 ultimate charge; Shop card removal 45 Obols once per Shop; eight new relics: Tallow Candle, Wandering Thread, Knotted Cord, Ashen Pin, Thorned Crown, Beaded Abacus, Red Thread, Overfilled Vial; four new Events: The Gilded Wound, The Kind Nurse, The Hound's Collar, The Empty Shrine); Profile Shop EXP and Materials tabs bought with Ducats (Memories 40/200/800, Domain material 500 - placeholders; not yet play-checked by the owner); enemy inspection (click an enemy's plate or sprite for its description and live moveset; Bosses list each HP bar, later phases by name and the Rouse; 61 descriptions); fixes (the card-reward pool offered only 12 cards, so the reward cards of 14 newer characters never appeared; C -> P labels in the SSR Selector; Inventory pull-source copy; Ringmaster's Toll the House Mana debt now shown on its plate). Internal only, not for the changelog: art tooling, the CI Check workflow, the DESIGN drift audit, and the lab report (docs/notes/run-variety.md section 10).

Start by checking git status, git log -1, git tag --points-at HEAD and ls release, then tell the owner what you need from him. Open threads: the Profile Shop tabs await his play check; combat-scoped Curses (inflictCurse, Gnawing Doubt) are engine-ready but no live enemy uses them yet; run-variety and Shop prices remain placeholders for balance.
```

## Background (from the 18 Oct handover; keep this section)

**Who and what.** The owner (GitHub: Narilus) signs off design and anything subjective, especially feel; he knows the game well and corrects drift quickly. Ask when a design question is genuinely open; don't invent answers to fill gaps. Bloomdrawn is a party-driven roguelike deckbuilder with a full RPG gacha layer and **no monetisation**. The main reference is Morimens; the setting is a flesh-flower from space. It is built by one continuous builder, in small commits that keep the game building and playable. The owner measures it by that steady growth, not by more process.

**Three previous attempts, kept as lessons.**

| Repo | What happened | Lesson |
|---|---|---|
| **Narilus/Gloomdrawn** (May–Jun 2026) | Loosely planned vertical slices: React + Phaser 4 + Motion. It got the furthest: real art, idle breathing, lunges, card hand feel, hex run map. | Presentation and feel came from building and playing, not from planning. It also had some hardcoding (roster lists, static per-card imports). |
| **Narilus/Bloomdrawn** (TS, Jun–Jul) | Strong architecture: deterministic engine, named RNG streams, schema-validated content, generic operations. It stalled at M3 in a perpetually failing audit loop, after about two weeks of "hardening" and quality-gate adapters. | Hardening needs a stopping point. Fix real bugs found by tests or play. Never run open-ended audits. |
| **Narilus/Bloomdrawn-Unity** (Jul–Aug) | Tested the Unity CLI. M0 and M1 took one day, then two weeks went to drag-acceptance harnesses, SHA-256 test locks and role pipelines, trying to make an agent prove card feel. The coder also kept re-making the same editor mistakes after fixes. | An agent cannot prove feel; the owner plays it. A mistake fixed once must be written down so it isn't made again (the **Known traps** in `CLAUDE.md`). |

- The old repos' `DESIGN.md` files were altered by agents and their numbers are wrong: use them for code ideas only, never for rules or numbers. The old art notes were undrawable prose; the art rules in `docs/DESIGN.md` exist to prevent that.
- Earlier cheap-model delegation rewrote tests to force passes. Delegation must never edit tests to make them pass (the **Tests** rules in `CLAUDE.md`).

**Reference material (`reference/` in the repo).** The original bundle stays as mood and history only; none of its UI layouts or names is design.

- `reference/concepts/`: four OpenAI concepts (garden combat, labyrinth map, Bloom Lash card, Pale Matron boss) that set mood and rendering only. `temptation-loop-owner-diagram.png` is the owner's sketch of the canonical loop motif.
- `reference/legacy-sprites/`: Gloomdrawn battle sprites and portraits for Maelia, Virelle and Kibane, which served as placeholders for the M0 spike; the game's art has since been redrawn.
- `reference/mockup/`: the v1 combat mockup and its screenshot, made before the owner's feedback. Superseded: the party order and z-order are reversed (they should run bottom-left front to top-right back, drawn front-last), the Bloom clock panel became the relics bar, and the palette moved to dusk grounds. The card frame, hand fan, portrait strip and HUD placement were still a fair start.

**Where the planning decisions went.** The 18 Oct planning session's decisions (Mana and costs, ultimates, Domains, the map and Bloom clock, gacha odds, the RPG meta layer, the combat screen, art) are in `docs/DESIGN.md` as the game now stands, and the stack is in `docs/ARCHITECTURE.md`; every later change is in `DECISIONS.md` (skill levels deferred, gear later, the desktop wrapper, audio, and so on). The session's open design items are all settled and its environment notes (CachyOS, Claude Code) are stale: the current machine facts are in **State** above.
