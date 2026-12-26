# PLAN

**Current milestone:** none: M6 Depth and polish signed off 6 Dec, the last milestone in this table
**Current task:** none: release 0.3.0 is published on GitHub 26 Dec after his test on Windows passed (tag `v0.3.0` on `bc306a7`; its changes are in `CHANGELOG.md`); what comes next is the owner's to choose. The `Deepseek` branch was merged into `main` on 24 Dec (fast-forward from `21c76f7` to `26f1bf7`, pushed): combat log, run variety, art tooling and CI, Profile Shop EXP/Materials tabs, the reward-card pool fix (labbed 24 Dec, `docs/notes/run-variety.md` §10, no number changes), the DESIGN drift audit and enemy inspection (`8f34a67`, accepted 24 Dec) are all on `main`, followed before publication by the card formula view, clearer Potentials and the percent-heal, Roster wording and Options spacing fixes. Before the release, enemy inspection was built: clicking an enemy's plate or sprite in combat opens a small window with its description and live moveset, Boss phases and Rouse included; all 61 enemy definitions carry descriptions; `previewIntentDef` previews any intent; engine/app tests, three e2e tests, `DESIGN.md` and `ARCHITECTURE.md` updated. Before that, the DESIGN drift pass was done (`docs/DESIGN.md` audited against the built game: roster, Bloom clock, tiles, banking, pull sources, trials, weapon pool, kit summaries, audio, menus and deferred skill levels; `docs/ARCHITECTURE.md` and `README.md` aligned; the run's card-reward pool now holds all 36 character reward cards and 4 Domain generic cards; stale `C` labels and Inventory pull-source text fixed); the Profile Shop gained EXP and Materials tabs for Ducats. Before that, the run variety expansion (`docs/notes/run-variety.md`, owner-approved 24 Dec) was built: run-scoped and combat-scoped Curses (including `inflictCurse` and Gnawing Doubt), Camp services (Rest, Purge, Vigil), Shop card removal, the approved relic and Event wave and Curse card art; rule tests, content validation, `npm run build`, `npm run e2e`, the lab run and the updated golden replay pass; feel check passed 24 Dec and the expansion is accepted. Before that, the combat log specified in DESIGN was built (engine-event lines, five filter chips, collapsed overlay, `e2e/combat-log.spec.ts`) and accepted 24 Dec; `tools/art` resolves Codex through `CODEX_BIN`, `PATH` or the Windows default install and gains `prompt` and `import`; `.github/workflows/check.yml` runs check and build on pushes and PRs, and those art/CI changes were accepted 24 Dec. Earlier, the upcoming kits (owner, 20 Dec) were done: two new SSRs whose kits need new engine mechanics, built one at a time. (1) **Sabina, the Offering Saint** (Rapture Hybrid, `docs/notes/sabina-kit.md`): built 20 Dec with the generic engine pieces (a status `max`, `applyStatus`'s `carryOn` and `fewestStacks`, damage at `highestHp` with `hits`, the `notVia` filter, a `floor` formula, a card's `discarded` effects); art picked (sprite 19 and portrait 04 by the owner, icon and card art by the builder at his say); lab reported (report only); feel check passed and joined the game 20 Dec, on the character banner and her signature on the weapon banner. (2) **Aranea, the Last Thread** (Spirit Hybrid, `docs/notes/aranea-kit.md`): built 21 Dec with the generic engine pieces (a status that `executes`, `applyStatus` at `lowestHp`; Threads and the Loom effects are party statuses her passive reads); art picked (sprite 16 and portrait 02 by the owner, icon and card art by the builder at his say); lab reported (report only, with a sequence-aware player); the Threads badge, Pursuit crosshair and execution marks built at the owner's request (`src/engine/forecast.ts`, `e2e/aranea.spec.ts`); feel check passed and joined the game 22 Dec, on the character banner and her signature on the weapon banner. Both upcoming kits are done and the staging setup is removed. Done before it: the Focus menu filters and inspection (owner, 20 Dec): the banners' Switch narrows the pool by Domain, and Inspect (or a right-click on a tile) opens a character's page, read-only, with Attributes, Kit and Potential and a Make Focus button; on the weapon banner it opens the wielder's page with the signature weapon first. Built 20 Dec (`src/app/Banner.tsx`, `CharacterPreview` in `src/app/Roster.tsx`, the chips shared with the inventory in `src/app/Filter.tsx`; `e2e/banner.spec.ts`); feel check passed and accepted 20 Dec. Before that: the quartet kits (`docs/notes/quartet-kits.md`, owner-approved 20 Dec): Faustina (Rapture), Lian (Spirit, the first Sentinel) and Beatrix (Unbound), so every Domain has four. Built with scenario tests; lab results are in the note (report only), pure Domain teams included. Art picked (sprites and portraits by the owner; weapon icons and card art by the builder at his say), feel check passed and joined the game 20 Dec: in the character banner pool, their signatures in the weapon pool. Every Domain now has four characters. Done since M6: survival kits round 1 (`docs/notes/survival-kits.md`), one healer per Domain, joined 13 Dec; the Flesh battery kit (`docs/notes/battery-kit.md`), Naftita, the Twice-Given, joined 19 Dec, so Flesh has four characters and the other Domains three; the desktop build (`desktop/`, `docs/notes/desktop-wrapper.md`): Electron, a portable Windows `.exe` and a Linux AppImage; release 0.1.0 published on GitHub 19 Dec under CC BY-NC-SA 4.0 with a donations permission (tag v0.1.0 on 938c3b3). Release 0.2.0 published on GitHub 23 Dec after his test on Windows passed (tag v0.2.0 on 51c05ed); its changes are in `CHANGELOG.md`. Release 0.3.0 published on GitHub 26 Dec after his test on Windows passed (tag v0.3.0 on bc306a7); its changes are in `CHANGELOG.md`. Decisions behind each are in DECISIONS.md.

## Milestones

Each milestone ends with the owner playing the build. **Bold** milestones are gates: nothing is built on top of them until he signs off.

| | Milestone | Scope |
|---|---|---|
| M0 | Foundation | Scaffold, engine skeleton, seeded RNG, save interface; PixiJS + Motion feel spike |
| **M1** | **First fight** | Starter four vs one enemy: full turn loop, all four Domain engines, drag/click/keys hand. Owner signs off feel |
| M2 | Combat breadth | Enemy tiers and roles, launch statuses, Transcend, run-persistent ultimates, first relics |
| M3 | The Labyrinth | Hex tiles, motifs and validator, temptation loop, fog, Bloom clock, Shops, Camps, Symptoms |
| **M4** | **First winnable run** | Rewards, Boss, banking, save and resume. Owner wins, quits and resumes a full run |
| M5 | Collection | Profile, levels, EXP bank, ascension, gacha and dupes; the four banner characters |
| M6 | Depth and polish | Weapons, Trials, depth tiers, art pass, audio, balance |
| Later | | Gear, more characters, authoring tool; an OST once the owner finds a source; skill levels (deferred, owner, 24 Dec) |

## Deepseek branch plan (24 Dec)

Work continued on branch `Deepseek`; it was merged into `main` on 24 Dec (fast-forward to `26f1bf7`). The combat log, run variety, art tooling/CI and enemy inspection are accepted (owner, 24 Dec); the Profile Shop tabs passed his play check (owner, 24 Dec, later). Release 0.3.0 was published on GitHub 26 Dec (owner); what remains is the owner's choice of next feature.

- [x] **Combat log** (accepted 24 Dec): `src/app/combatLog.ts`, `CombatLog.tsx`, `src/app/combatLog.test.ts`, `e2e/combat-log.spec.ts`; recorded in `DECISIONS.md`.
- [x] **Run variety** (accepted 24 Dec): Curses (run-scoped and combat-scoped, `inflictCurse` and Gnawing Doubt), Camp services (Rest, Purge, Vigil), Shop card removal, eight relics and four Events (`docs/notes/run-variety.md`), with Curse card art picked; rule tests, content validation, lab and golden replay reported; recorded in `DECISIONS.md`.
- [x] **Art tooling and CI** (accepted 24 Dec): `tools/art` resolves Codex through `CODEX_BIN`, `PATH` or the Windows default install, and adds `prompt` and `import`; `.github/workflows/check.yml` runs check and build on pushes and PRs; recorded in `DECISIONS.md`.
- [x] **Profile Shop wares** (built 24 Dec; play check passed, owner, 24 Dec, later): EXP and Materials tabs selling Faint/Clear/Vivid Memories (40/200/800 Ducats) and each Domain's ascension material (500 Ducats), placeholders, beside Character dupes; tests and e2e added; `DESIGN.md` and `ARCHITECTURE.md` updated.
- [x] **DESIGN drift** (24 Dec): `DESIGN.md` audited against the built game and corrected (roster and no tutorial, Bloom clock and Bloom nodes, banking and pull sources, Trials, weapon pool, kit summaries, audio, menus, skill levels deferred, self-sacrifice warning); `ARCHITECTURE.md`, `README.md` and `CLAUDE.md` aligned. Found and fixed: the run's card-reward pool was missing the 28 reward cards of the 14 newer characters (now all 36 + 4 generic, with an invariant test; labbed 24 Dec, `docs/notes/run-variety.md` §10: newer characters' cards are offered, shifts inside noise, no number changes), the Profile screen's old `C` labels (now `P`), and the Inventory pull-source text.
- [x] **Enemy inspection** (accepted 24 Dec): clicking an enemy's plate or sprite opens a small window with its description and live moveset; Bosses list each HP bar, phase name and Rouse; 61 enemy descriptions added; `previewIntentDef` in the engine; `src/app/enemyInfo.ts`, `EnemyInfoPanel`; tests and `e2e/enemy-info.spec.ts`; recorded in `DECISIONS.md`.
- [x] **Merge to `main`** (owner, 24 Dec): `Deepseek` fast-forwarded into `main` at `26f1bf7` and pushed; `Deepseek` sits at the same commit.
- [x] **Release 0.3.0** (owner, 26 Dec): published on GitHub after his test on Windows passed (tag `v0.3.0` on `bc306a7`), including the card formula view, clearer Potentials, card-text fixes, Options Visual spacing and updated `CHANGELOG.md`; both packages rebuilt before publication.
- [ ] **Next feature, the owner's choice.** Remaining candidates:
  1. **OST:** once the owner finds a source - tracks for the map, fights and Bosses, a Music slider, and licence updates. Footsteps are dropped (owner, 24 Dec).
  2. **Skill levels** (deferred, owner, 24 Dec): design and build only if the owner revisits them.
- [ ] **Small follow-ups when their area is next touched:** a short "where to change what" file map in `docs/ARCHITECTURE.md`; durable review screenshots under `art/cut/` instead of transient `test-results/`; split large UI files only as part of real feature work, never as a standalone refactor.

## M0 tasks

### M0.1 Scaffold ✅
Vite + React + TypeScript (strict) in one package, with the folder layout from ARCHITECTURE.md (`src/engine`, `src/game`, `src/content`, `src/stage`, `src/app`, `src/save`, `tools/lab`). Set up ESLint with an import-boundary rule, Vitest, and Playwright using the system Chromium. Add the scripts `dev`, `build`, `check`, `e2e`, and an `engines` field matching the installed Node.
**Done when:**
- `npm run check` passes.
- A deliberate `src/engine` → `src/app` import fails lint. Prove it once, then remove it.
- `npm run e2e` boots the app and takes one screenshot.

_Done 18 Oct. No system Chromium is installed, so Playwright uses its own Chromium from `npx playwright install chromium`. TypeScript is pinned to 6.0 because typescript-eslint doesn't support 7 yet._

### M0.2 Engine core ✅
- State types.
- `apply(state, command, registry)` returning new state plus ordered events, or a rejection.
- A FIFO resolution queue, and trigger dispatch with the fixed order from ARCHITECTURE.md.
- Chain depth cap of 8, and no self re-fire.
- A small seeded PRNG with named streams stored in state.

**Done when** tests prove:
- the same seed and commands give identical events and state;
- a draw on one stream never shifts another;
- a rejected command leaves state deeply equal;
- a deliberately looping fixture trigger stops at depth 8 with a log event.

_Done 18 Oct. "No self re-fire" is implemented as: a trigger is skipped if its key is already in the chain's ancestry. Ops mutate a `structuredClone` draft; nested control-flow ops return `then` and run ahead of queued triggers._

### M0.3 First operations and content ✅
- Operations: `damage`, `gainShield`, `draw`, `gainResource`, and `ifConsume`, each with validate, resolve, preview and describe.
- A modifier pipeline covering at least flat-outgoing and the Shield steps.
- Formula trees.
- A Zod-validated registry with cross-checks.
- Fixture content: a training dummy, plus Strike and Defense for the starter four (placeholder numbers).

**Done when:**
- A `scenario(...)` test plays Strike into the dummy and its preview equals the result.
- A card pointing at a missing status fails registry validation with the file and ID.
- `ifConsume` spends nothing when its branch can't resolve.

_Done 18 Oct. Also added `applyStatus`, because the missing-status check needs an op that references a status. The registry is built by globbing content files, so errors carry the file path. Deferred to M1: the "exactly five personal cards per starter" cross-check, since starters only have Strike and Defense so far. Placeholder stats: HP 50, Attack 4, Defense 4; Strike 6 + Attack, Defense 5 + Defense; dummy 60 HP._

### M0.4 Save interface ✅
Versioned save envelope (schema and content version). Two adapters: idb-keyval and in-memory for tests. Keep the previous good save. Export/import as a JSON file.
**Done when:**
- A round-trip test passes.
- A simulated failed write leaves the last good save readable.
- A v0→v1 migration fixture passes.

_Done 18 Oct. Saves are stored as JSON text. A write checks that the new save reads back before storing it, and only copies `current` to `previous` if `current` is readable. The idb adapter was checked once in Chromium. Export and import are text in and out; the file buttons come with the first UI that needs them. Real save kinds (profile, run) are defined when their state exists._

### M0.5 Feel spike (owner gate for M0) ✅
- The PixiJS v8 stage mounted in React, at 1920×1080 logical size and scaled to fit.
- Party of four on the SW→NE diagonal, drawn front-last, using Gloomdrawn sprites from `reference/legacy-sprites/` and silhouettes where art is missing. Three placeholder enemies on the right.
- Idle breathing offset per actor.
- Lunge-from-home with cancel-and-restart, plus target recoil and a damage number, all driven by Motion.
- React hand fan:
  - hover raises a card;
  - drag past the play line arms it;
  - release casts it, or picks a target for single-target cards;
  - drag back, Escape or right-click cancels;
  - number keys select and Enter confirms.
- Wired to the real engine for Strike and Defense.

**Done when:**
- The owner plays it and says the hand and lunges feel at least as good as Gloomdrawn.
- One small Playwright check confirms that after 20 rapid plays every actor settles back at its home point.

_Signed off by the owner 18 Oct. The line-up is Maelia, Virelle and Kibane (the three Gloomdrawn sprites) plus Leonora as a silhouette, against three training dummies. Virelle and Kibane got placeholder Strike/Defense for this. The settle check passes, and it fails when lunges are made to start from the current position instead of home. Input: drag, click-then-click, and keys (1–0, Enter, Esc, ←/→ to change target, E for End Turn). Right-click, Esc or dragging back down all cancel._

### M0.6 Art pipeline (parallel, owner-paced) ✅
Owner installs the Codex CLI. Then confirm `codex exec` can generate an image from the prompt stem. Write briefs for the starter four (Maelia, Agathe, Anthe, Leonora) from DESIGN.md, generate 2–3 options each into `art/raw/<character>/`, and keep the prompt text beside each.
**Done when:** the owner has picked a direction for each starter, or has given notes for a second pass.

_18 Oct: pipeline confirmed. `codex exec` with its built-in image tool saved `art/raw/agathe/agathe-01.png` (1024×1536) from the stem plus brief. Run it with `< /dev/null`. Briefs for the other starters wait on the owner's notes on this test._

_18 Oct, owner's note: side-view battlers in HD pixel style, with a background-removal workflow. Built `npm run art` (gen/cut/sheet) with a battle sprite stem in DESIGN.md. Transparent requests return real alpha; chroma key works but leaks into see-through parts. `cut --px N` imposes a true pixel grid, because generated pixel art has none. Agathe options 02–05 are in `art/raw/agathe/` (04–05 use a Gloomdrawn sprite as style reference)._

_19 Oct: owner picked Agathe-02 (keep the rest for skins or alts) and asked for crisp sprites at every resolution. The blur at 1080 was the canvas being CSS-scaled at a fractional offset, plus GPU downscaling; both fixed. `pick` stores sprites at 1024px. Agathe-02 is in the slice, front row. Options for Maelia, Anthe, Leonora and the Bloom-Rib Hound are in `art/raw/`._

_19 Oct: **done.** Owner picked Maelia-02, Anthe-03, Leonora-02 and Bloom-Rib Hound-02 (all options kept). The slice party is now the starter four with their picked sprites. Portraits are still Gloomdrawn placeholders or letters._

## M1 tasks

The kits are in `docs/notes/starter-kits.md` (approved 19 Oct). Transcend waits for M2, so each starter brings four cards here and the deck is 16. The slice fight starts every gauge at 70.

### M1.1 Domain engines
Flesh (Embryo, the Poison status), Rapture (Tentacles, damage per hit lasting the combat, the end-of-turn volley, lowest-HP-first with overflow), Spirit (Essence, Retain, the Ritual cleanup discount to 0, held-turn counters) and Unbound (Mana debt). New operations: `gainMana`, `manaDebt`, `chargeUltimate`, `volley`, `changeCost`, `repeatNext`.
**Done when:** each operation and Domain hook has rule tests, including overflow across enemies, a Ritual reaching 0, and debt that never takes Mana below 0.

_Done 19 Oct. Domains are content modules (`src/content/domains/`) whose hooks resolve after every other trigger. Retain, held-turn counts and next-card effects are engine rules; a card's ultimate charge is a `charge` field, so a repeat doesn't charge twice. Choices to confirm with the owner: Poison is HP loss that ignores Shield; Mana debt beyond one full refill is dropped rather than carried; "when a turn starts with Mana debt" fires after the turn's draw, so an extra draw isn't swallowed by the draw-to-5._

### M1.2 The starter four
Stats, cards, passives and ultimates for Maelia, Agathe, Anthe and Leonora as data. The ultimate command and gauges; Strike and Defense charge 10.
**Done when:** every card, passive and ultimate has a kit scenario, a golden replay of a scripted fight is stable, and the content contains no engine code.

_Done 19 Oct. Kits are data in `src/content/characters/`, with authored text whose `{path}` slots show live numbers (validated at build). New engine pieces: the `fireUltimate` command and its preview, `heal`, `when`/`gte`, Poison on all enemies, and once-per-turn and `direct` trigger limits. `src/content/scenarios/kits.test.ts` has a scenario per card, passive and ultimate; `golden.test.ts` replays a fixed-policy fight against `golden/slice.txt` (update deliberately with `npx vitest -u`). The slice starts gauges at 70; firing them in the UI is M1.4._

### M1.3 The Bloom-Rib Hound
The enemy phase with intents from a seeded cycle, each previewed with its exact number. Win and loss end the combat.
**Done when:** intent tests pass, and the shown intent number always equals the damage dealt.

_Done 19 Oct. Enemies list intents that cycle in order; the enemy phase acts them in slot order and reveals the next. `previewIntent` gives the shown numbers from the resolving code. The slice and the golden replay are now the Hound fight. To confirm with the owner: an enemy's Shield clears when its own turn starts, mirroring the party's._

### M1.4 Combat UI
- Domain counters: Embryo, Tentacles × damage per hit, Essence.
- Mana debt in the orb.
- Ritual costs showing printed and current.
- Ultimate gauges on the party bar with a confirm to fire.
- The Hound's intent, Poison on the enemy.
- A win/lose screen with Restart.
- Default animations for volleys, ultimates and Poison ticks.
- The Hound's sprite on the right.

**Done when:** the e2e boots into the M1 fight and plays one full turn. The owner plays the fight and signs off feel (gate). ✅ Signed off 19 Oct.

_Signed off 19 Oct, after playtest fixes: turn counts run on the turns where they matter, combat start's events play, and the enemy sprites are in. Built 19 Oct: Portrait rings are the ultimate gauges (click, or Shift+1–4, when Ready, then confirm). Domain counters sit under the portraits; hover a portrait for its passive and ultimate. The Hound shows its intent with exact numbers, and the party bar shows incoming damage, Safe or Lethal. End of turn plays out in order (Tentacles, Poison, then each enemy action), and the hand waits until it finishes. Dev builds take `?enemies=` for other fights._

_19 Oct, owner's playtest: mechanics all work. Changes made: Shield blocks Poison; HP and Shield bars step as each hit lands (`vitals` from the engine); one badge per Domain (Tentacles shows the total with count × damage per hit); keyword tags on their own gold line and live damage and Shield numbers and status names coloured in card text, for the owner to judge. Then, at the owner's request, an icon set (`src/app/icons.tsx`: tentacle, embryo, essence, shield, poison, attack) replaces badge words, with hover and focus tooltips holding the name and rule; intents show an icon per action._

## M2 tasks

Content and rules are in `docs/notes/m2-content.md` (approved 19 Oct). Portraits and enemy sprites run through `npm run art` in parallel, owner-paced.

### M2.1 Launch statuses ✅
Bleed, Vulnerable, Weak, Stun, Delay and Falter. Statuses on the party side apply to the whole party. Statuses tick at the end of their side's turn. Control resistance turns Stun and Delay into Falter. Party statuses show on the party bar, with icons and tooltips.
**Done when:** each status has rule tests (stacking, timing, decay, interaction with Shield), and previews show Weak, Vulnerable and Falter in the numbers.

_Done 19 Oct. Statuses are content (`src/content/statuses/`) on generic fields; the party has one shared status list. `src/content/scenarios/statuses.test.ts` covers each. After the M2 playtest, a turn count drops at the end of each turn where it matters (Weak: the bearer's own; Vulnerable: the other side's), never in the turn it landed in. See DECISIONS.md._

### M2.2 Transcend ✅
The fifth card for each starter (deck 20). The `transcend` operation: once per combat, a Graveyard, +35 charge, and a Transcended ultimate for the rest of the combat. Generated cards (Maelia's Seed Pod). The "exactly five personal cards" check turns on. The portrait shows the Transcended state.
**Done when:** each Transcend card and Transcended ultimate has a kit scenario, and a Transcend card can't resolve twice in one combat.

_Done 19 Oct. `transcend` and `createCard` operations, an `exhaust` keyword (to the Graveyard), `ultimate.transcended` in each kit, and the five-slot check is on. Virelle's and Kibane's M0 placeholders were removed (their kits come in M5). The golden replay now plays a 20-card deck._

### M2.3 Enemy roster ✅
The approved enemies and encounters. Intents that apply statuses, Shield or heal allies, or summon; summons join next round in a free side slot. Multi-enemy layout and aiming.
**Done when:** each enemy's intent cycle and role has a scenario, summons respect the slot limit, and intent previews equal results.

_Done 19 Oct. Enemies hold a fixed `slot`; a fight lays out its starting enemies plus what they can summon (at most 4), and summons take a free slot and act from the next round. `summon`, Shield for allies, heal the weakest ally, encounters as content with HP overrides, enemy sizes. `enemies.test.ts` covers each role, and checks shown against dealt damage in every encounter. Enemies stand in as dummies until the owner picks sprites (options in `art/raw/`; whelp 03–04 replace 01–02, which missed the brief)._

### M2.4 Relics ✅
The approved relics, as triggers and modifiers, with Common, Uncommon, Rare and Cursed tiers. A relic bar along the top with tooltips.
**Done when:** each relic has a rule test, and relic trigger order follows acquisition order.

_Done 19 Oct. Seven relics as content (`src/content/relics/m2.ts`) with name, tier and text. New engine pieces: a `handDrawn` moment after the turn's draw, trigger filters by card slot, charge for the triggering card's owner, party damage for relics. A relic bar with tier colours and tooltips; dev builds take `?relics=`._

### M2.5 The gauntlet (owner gate) ✅
A three-fight run: normal, normal, elite. Party HP, gauges and relics carry over; gauges start at 0. Pick one relic from three after each win; "Run again" after a loss or the final win.
**Done when:** a golden replay of a scripted gauntlet is stable, the e2e plays into fight 2, and the owner plays it and signs off.

_Signed off 19 Oct, after playtest fixes: turn counts run on the turns where they matter, combat start's events play, and the enemy sprites are in. Built 19 Oct: `src/game/run.ts` holds the run (seeded encounters and fight seeds; HP, gauges and relics carry; relic offers; win and loss); the app's Gauntlet screen runs it, with a relic pick after each win and "Run again" at the end. Dev URLs: `?fights=` sets the encounters, `?enemies=`/`?relics=` give a single test fight. The scripted golden run wins all three fights with HP to spare, so expect to tune numbers._

## M3 tasks

Content and rules are in `docs/notes/m3-labyrinth.md` (answered 19 Oct).

### M3.1 The hex board ✅
Axial hex coordinates, tiles and their lifecycle (cleared tiles become path, Collapsing tiles vanish when stepped off, one-use Camps and Symptoms), adjacency, shortest routes over open tiles, and fog (layout, contents, landmarks). Pure, in `src/game/`.
**Done when:** board rules have tests: routes, stopping at content, Collapsing on step-off, fog reveal distances.

_Done 19 Oct. `src/game/hex.ts` (axial coordinates) and `src/game/board.ts` (tiles, routes, walking, fog, tile lifecycle), with the owner's fog distances (layout and contents at 2, landmarks at 4) as constants. Walking stops on every fight and choice tile. `board.test.ts` also builds the owner's temptation loop by hand and checks it behaves as drawn: a free first visit through both Collapsing tiles, the Symptom on any return, and taking the Symptom first keeps both Collapsing tiles._

### M3.2 Motifs and the validator ✅
Motifs as content (slots with roles and sockets), stitched into one board from the run seed, roles filled from pools. The never-stranded validator replays every Collapsing order. The temptation loop motif, as the owner drew it.
**Done when:** the validator rejects a hand-made stranding board, and passes boards from many seeds; the temptation loop behaves as drawn (free first visit, Symptom on return).

_Done 19 Oct. Motifs are drawn as text rows of hexes (`src/content/motifs/m3.ts`, legend in `src/game/motif.ts`); `src/game/labyrinth.ts` stitches them (route motifs heading east within a sixth of a turn, side motifs on sockets, touching only at joints, a joint touching only plain path), fills fights from pools and rerolls any board `findStranding` rejects. The M3 set gives 60 tiles, a 17–18 step route, 5–7 fights, 2 elites, 3–4 Events, 1–2 Shops, 2 Camps and 1 Symptom on every one of 200 seeds (`src/app/labyrinth.test.ts`), and the loop's Shop is never reachable without the toll. Found on the way: two Collapsing tiles side by side are a trap (on one, across, back off), which is why the loop pairs its Collapsing tile with the Symptom. The Boss tile draws from the elite pool until M4._

### M3.3 The map screen ✅
The board in React/SVG: fog, landmarks, the party token, click-to-move, tile tooltips. Entering a fight plays it and returns to the map.
**Done when:** e2e walks into a fight and back; the owner can read the board at a glance.

_Built 19 Oct, for the owner to look at. `src/game/expedition.ts` is the run: walking (the board after each step), fights from tiles, HP, gauges and relics carried, an elite's relic pick from three, a win at the Boss, and Symptoms that must be taken or turned back from. `src/app/LabyrinthMap.tsx` draws the revealed board as SVG hexes with labels, previews the route on hover with step numbers, and walks the party token tile by tile. Shops, Camps, Events and Symptoms show placeholder panels until M3.5–M3.6. The Labyrinth is now the default screen; `?fights=`, `?enemies=` and `?relics=` still open the gauntlet or a test fight, and `?seed=` and `?encounters=` set the board and its fights in dev builds._

_Owner feedback 19 Oct, applied: layout fog at 3 (contents stay at 2) so a tile's edge shows whether it leads on; routes cross only tiles whose contents are known, so the outer ring can't leak a fight; the view is centred on the party and follows it, instead of fitting the whole board. The Victory panel and the Obol counter move to M3.5._

### M3.4 The Bloom clock ✅
Ticks on fights, Events and Camp use; stages on the map; enemy scaling by stage at fight start; the Boss direction marker from Flowering; pods from Fruiting (removed after play, below).
**Done when:** tick and stage rules have tests, and scaled enemies preview and resolve the same numbers.

_Done 19 Oct. `src/game/bloom.ts` holds the stages (ticks 3/6/9/12, enemies +10/20/35/50%, placeholders), the Flowering elite draw for unseen fights, pods from Fruiting (2 per tick within 3 of the party), and the Boss direction. Won fights and Events tick the clock. The engine takes an `enemyScale` per fight: enemies' max HP (summons too) and outgoing damage, in the shared pipeline, so intents preview what resolves (`src/engine/scale.test.ts`). The map shows the stage, ticks to the next, a tinted ground per stage, pod tiles and a Boss marker at the view's edge. `?clock=N` starts the clock at N in dev builds; e2e wins a fight from 11 and sees Fruiting's pods._

_Owner feedback 20 Oct, applied: pods made single-lane paths a slog and are removed; Fruiting's pressure becomes Bloom nodes in M3.6. Fixed a bug found in play: Whelps summoned into a fatal Choir Bell volley kept their sprites and shadows, because a volley reported only its final HP and a win partway through dropped its remaining hits and deaths. Status timing now goes by source (DECISIONS, 20 Oct)._

### M3.5 Obols and Shops ✅
Obols from first clears; Shop stock and prices fixed by the seed on first reveal and kept all run; buying relics and services. A Victory panel listing a won fight's rewards before the map returns, and an Obol counter on the map.
**Done when:** a Shop keeps its stock across visits, can't be farmed, and buying is tested.

_Done 20 Oct. Won fights give 20 Obols (elites 45) plus the Bloom stage's bonus, shown on a Victory panel that also holds an elite's relic pick; the map shows the Obols held. A Shop rolls its stock on first entry from its own stream (one relic per tier from those not owned or on sale elsewhere, at 50/80/120/30) and keeps it, with what is sold, all run; Mend heals 25% of max HP for 40, once per Shop. Rules and tests in `src/game/expedition.ts` and `src/app/expedition.test.ts`. `?obols=N` starts a dev run with Obols._

### M3.6 Camps, Events and Symptoms ✅
The run's own deck; ownerless Symptom cards; Camp choices; Events as content with choices; Fruiting's Bloom nodes (a fight, a ±10% current HP gamble, or a Symptom card; DECISIONS 20 Oct).
**Done when:** each Camp choice, Event, Symptom and Bloom node choice has a scenario test.

_Done 21 Oct. Engine: cards without an owner are the party's own, dealt in from `CombatSetup.deck` and played by the front member; `percentOf` reads a share of party HP; `drawFewer`. The four Symptoms are content with scenarios (`src/content/scenarios/symptoms.test.ts`), and the four Events are content (`src/content/events/`). The run keeps its deck; Camps Rest for 30% of max HP and tick; Events are a forced choice that ticks; Bloom nodes are sown from Fruiting on. Tests for each in `src/app/expedition.test.ts`. Choices made without the owner are listed in `docs/notes/m3-labyrinth.md` ("As built in M3.6")._

### M3.7 A Labyrinth run (owner playtest) ✅
A whole board from the entrance to the Boss tile, with Run again.
**Done when:** a golden replay of a scripted run is stable, and the owner plays it and signs off.

_Golden replay done 22 Oct (`src/app/expedition.test.ts`, `src/app/golden/labyrinth.txt`): a scripted party explores the whole of board 7, stopping on every fight and choice it finds (resting when hurt, buying what it can, taking the first open Event choice, cycling a Bloom node's choices), and makes the Boss its last stop. It wins on seed 7 and plays every one of 30 boards to an end without getting stuck (19 won). Signed off by the owner 23 Oct._

## M4 tasks

Rules and content are in `docs/notes/m4-run.md` (answered by the owner 24 Oct).

### M4.1 Card rewards ✅
The twelve reward cards as content. After a normal fight the Victory panel offers 3 cards from the party's pool (members' own cards, generic cards of the party's Domains, Unbound's always), each generic card with a random eligible owner; take one or skip. A taken card joins the run's deck, played by its owner.
**Done when:**
- scenario tests prove each reward card;
- tests prove the pool never shows a Domain the party lacks, never repeats a card in one offer, and only gives generic cards to eligible owners;
- elites and the Boss offer no cards;
- a taken card is in the next fight's draw pile, played by its owner, and the offer replays exactly from the seed.

_Done 24 Oct. Reward cards are content: each character's two beside her kit (`reward: true`), and each Domain's generic card in its Domain file (`domain`). Unbound's Domain is marked `anyTeam`, so its card is always offered and goes to anyone. The run's deck holds cards with owners (`RunCard`); a card without one is a Symptom, played by the front member. Long Vigil needed `damage` to hit every enemy, which lands hit by hit with vitals like a volley. The Victory panel shows the cards as card faces with the owner's stats as numbers (what depends on the fight shows as written), and the map's plaque became "Run deck", listing cards with their owners and Symptoms in gold. Card offers draw from their own stream, so boards, relic offers and Shop stock come out as before. Tests: `src/content/scenarios/rewards.test.ts`, "card rewards" in `src/app/expedition.test.ts`; the golden replay now takes the first card each time._

### M4.2 The Boss ✅
HP bars per phase, the phase break (immunity until a Rouse that clears statuses), a phase cycle chosen by the Bloom stage, and no Bloom scaling for bosses. The Hollow Abbess with Rooted and, at Fruiting, Full Bloom as her second phase. The stage gives her a large anchor with her Novices in side lanes, and blips under her bar. Her sprite through `npm run art`, picked by the owner.
**Done when:**
- engine tests prove a bar break loses the rest of the hit, refills the next bar, blocks damage until the Rouse, and the Rouse clears statuses and switches the cycle;
- scenario tests prove both of her second phases and that the Bloom doesn't scale her;
- the Boss tile holds her, and the owner has seen her fight.

_Built 24 Oct, with sprite 01 picked by the owner (03 kept in `art/raw/hollow-abbess/`). The owner won his first try on 194 of 210 HP, so her damage is up about 25%, then about 20% more after his second try, and she calls two Root-Sworn Novices of her own, who shield her (draft in `docs/notes/m4-run.md`, "Her Novices"); Novice sprite 02 picked by the owner (all four kept in `art/raw/root-sworn-novice/`). Signed off by the owner after the second raise (24 Oct). Engine: `phases` on an enemy, `fall` in every HP-taking operation (damage, which also gained `allEnemies` in M4.1, loseHp and volley), `rousing` with immunity in the damage pipeline and `loseHp`, the Rouse in `actIntent`, `clearStatuses`, and `barBroken` with per-hit vitals that carry the bar. The Bloom never scales the Boss tile's fight, and from Fruiting on the encounter's `fruiting` encounter (Full Bloom) is fought instead. Tests: `src/engine/phases.test.ts`, `src/content/scenarios/boss.test.ts`, "the Boss" in `src/app/expedition.test.ts`; the golden replay now ends against her. Choices made without the owner are in `docs/notes/m4-run.md` ("As built in M4.2")._

### M4.3 Profile and banking ✅
A profile save with banked pulls and a run count. A win banks 5 pulls (10 at Fruiting); a defeat or abandon banks 1 per elite beaten (3 at most). A result screen lists what was banked and why.
**Done when:** tests prove each banking case, including that a run quit before any progress banks nothing, and the profile survives a reload.

_Built 24 Oct; signed off by the owner with M4.4 (25 Oct). The run counts elite tiles beaten (`elites`); `runBanking` (`src/game/profile.ts`) gives the pulls and a line per reason, and the numbers live in the expedition's `banking`. When a run is won or lost, the app banks it into the profile in IndexedDB (`src/app/profile.ts`) once, and the result screen lists the reasons, the run's pulls and the pulls banked in all. Abandoning comes with its menu in M4.4; its banking is built and tested. Tests: "banking" in `src/app/expedition.test.ts`, `src/save/profile.test.ts`. Choices made without the owner are in `docs/notes/m4-run.md` ("As built in M4.3")._

### M4.4 Save and resume ✅
The run saved at map steps, node results and after each combat command, with the previous good save kept. A title screen with Continue, New run (which asks, then abandons a saved run) and the banked pulls. Abandon in a map menu. A save that can't be migrated ends as an abandon and banks its share. Export and import of one save file.
**Done when:**
- tests prove a run saved and loaded at any point plays on identically, a failed write keeps the last good save, and an unreadable run banks its share;
- an e2e test closes the page mid-fight and mid-walk and resumes on the same state;
- an export imported into an empty browser gives back the same profile and run.

_Built 24 Oct; signed off by the owner with M4.3 (25 Oct). The title screen opens the game (Continue, New run, banked pulls, Export and Import save); the map has a Menu with Title screen and Abandon run. The run is saved at every settled step and after every combat command; the profile (schema v2) tracks the run in progress and its elite tally. `src/app/saves.ts` boots, saves, banks and moves files; `src/save/run.ts` checks a run's outline and `src/game/check.ts` its content IDs. Tests: `src/app/saves.test.ts`, the golden replay saved and loaded before every decision and after every combat command (`src/app/expedition.test.ts`), `e2e/resume.spec.ts` (closing mid-walk and mid-fight, Abandon, export into an empty browser). Choices made without the owner are in `docs/notes/m4-run.md` ("As built in M4.4")._

### M4.5 A full run (owner gate) ✅
**Done when:** the owner wins, quits and resumes a full run, and a golden replay of a scripted run through a save and a resume is stable.

_The golden replay through saves is in since M4.4: "the golden replay" in `src/app/expedition.test.ts` saves and loads the run before every decision and after every combat command, and still matches `golden/labyrinth.txt`. Signed off by the owner after a full run, quit and resumed (25 Oct). In an earlier run he saw Promissory Note after Bud Cutting gain only 4 Mana and 2 debt; it doubles in every test and in his later run, so it is being watched for an edge case (scenario in `src/content/scenarios/kits.test.ts`)._

## M5 tasks

Rules and names are in `docs/notes/m5-collection.md` (answered by the owner 25 Oct).

### M5.1 Roster and party select ✅ (signed off by the owner 26 Oct)
The profile owns characters: every profile owns the starter four, and an older profile save migrates to own them. A Roster screen and a character page (stats and kit) from the title screen. Party select before New run: any four owned characters, in order. The working names on screen (Purified Blooms for pulls).
**Done when:**
- a test proves a run starts with the chosen party and order, and its card offers follow that party;
- an M4 profile save loads, owning the starters, with its Blooms and run count;
- party select rejects a party with an unowned character, a repeat, or not four;
- e2e picks a party and starts a run.

_Done 25 Oct. The profile (save v3) lists the characters gained; every profile owns the starters (`src/content/roster.ts`) without listing them, so older saves need no content to migrate. It also keeps the party the last run started with, which party select offers next. The title screen shows Purified Blooms and has a Roster: a tile per owned character opens her page (title, Domain, stats, passive, ultimate and its Transcended form, her five cards and reward cards, numbers from her stats; characters now have a `title`). New run (after the abandon confirm, if a run is saved) and Run again open party select: click a character to add or remove her, the arrows move her, and Start run needs four different owned characters. Tests: `src/game/profile.test.ts`, "a run fields the party chosen" in `src/app/expedition.test.ts`, the v2 migration in `src/save/profile.test.ts`, `e2e/party.spec.ts`. With only the starters owned, party select can only reorder them until M5.3._

_Reworked 26 Oct after the owner's review. Party select is now two panes: five team presets on the left (renamable; save v4 keeps them and the one chosen, and a v3 save's last party becomes Team 1), and the chosen team's four places on the right. A place opens the character list: a character goes in, or swaps places with where she was; Remove empties it. Quick select fills the four in click order. Every character's art stands at one height (roster, places, character page), so wide art (Anthe) is no longer shrunk; wider art is cut at the sides. Tests: the preset rules in `src/game/profile.test.ts`, the v3 migration in `src/save/profile.test.ts`, the presets in `src/app/saves.test.ts`, `e2e/party.spec.ts` (including Anthe's art height against Maelia's)._

### M5.2 The banner four ✅ (the owner moved on 27 Oct)
Virelle, Isadora, Kibane and Hester as content: kits and reward cards from `docs/notes/banner-kits.md` (reviewed by the owner 25 Oct), with the engine pieces it lists. A lab script in `tools/lab/` measures damage per turn for Flesh, Rapture and Spirit pairs, so Spirit's numbers can be set against Rapture's snowball. Sprites and portraits through `npm run art`; the owner picks.
**Done when:**
- every card, passive, ultimate, Transcend and reward card has a scenario test;
- the owner has seen the damage curves and agreed Spirit's numbers;
- the owner has picked the art.

_In progress 26 Oct. The engine pieces are in (`repeat`, `targetStacks`, `volleyFired` and `controlled` events, filters by status, keyword, card and party, a `volleys` modifier and statuses that end with the turn; `src/engine/hooks.test.ts`). The four kits are content (`src/content/characters/`), with a scenario for every card, passive, ultimate, Transcend and reward card (`src/content/scenarios/banner.test.ts`). Dev builds take `?owned=all` to field them before the gacha. `npm run lab` measures the damage curves (`tools/lab/`); the results are in the kits note. 27 Oct: the owner agreed the Spirit proposal (Ritual damage per Essence and Essence per held Ritual doubled), and it is in. He picked Virelle 01, Isadora 02 and Hester 01, now in the game, and Kibane 04 from a rewritten brief. Flesh trailed both other Domains in the lab; his tuning is in (combo Virelle, Maelia's Strike rider, Poison ×4, Bleed ×3, with Fleeting copies in the engine), and Flesh now leads over turns 1–4 and reaches about three-quarters of Rapture over ten. After his run with Virelle, Maelia, Isadora and Agathe (Boss down in two turns, 173 HP left) enemies were tuned: normal ones about 50% more HP, elites double HP and about 10% more damage, the Boss two bars of 500 and about 10% more damage (`docs/notes/m2-content.md`, `docs/notes/m4-run.md`). He tests these alongside M5.3._

### M5.3 The gacha ✅ (signed off by the owner 29 Oct)
The character banner (the banner four) with a Focus the player picks (owner, 28 Oct: no Standard banner), on its own seeded stream in the profile: SSRs 50/50 for the Focus, guaranteed after two losses, with pity and losses kept across Focus changes; SSR 3%, SR 15%, R 82%, hard pity at 30, a ten-pull with at least one SR. Before weapons, an SR gives ascension materials and an R gives Memories and Ducats. Every pull is audited, gives Pollen, and spends one Purified Bloom. A new profile starts with 10. The banner screen (owner, 29 Oct): the Focus large, Blooms top right, and along the bottom Rules (the odds), History (every pull, under the 50/50 status), the pity counter, Switch (the pool), Pull 1 and Pull 10.
**Done when:**
- tests over many seeded pulls prove the rates within tolerance, an SSR by pull 30 every time, and an SR in every ten-pull;
- each audit entry records the banner, pity before and after, the result, its dupe handling and the Blooms before and after;
- pulling never changes a run's streams, and a pull without a Bloom is rejected;
- e2e pulls once and ten times and sees the history.

_Built 27 Oct. `src/game/gacha.ts` pulls on the banner (`src/content/banners.ts`) from the profile's own stream, seeded on its first pull; profile save v5 adds dupes, items and the gacha (stream, pity per family, every pull's audit record). Placeholders, my call: an SR gives 1 of a random Domain's material, an R 1 Faint Memory and 100 Ducats; every pull 1 Pollen, a copy past P5 40 more. An SSR's dupe level is counted now (P1–P5) for the audit; M5.4 makes it do something. The banner screen is on the title screen. 28 Oct: the Standard banner became the character banner with a Focus (save v6 carries the Standard pity over); a lost 50/50 gives 10 Pollen more (placeholder), and the screen warns when the Focus is at P5. 29 Oct: the banner screen shows only the Focus, with the pool, history and rules in containers opened from the bottom bar, and a pull's results over it. Tests: `src/game/gacha.test.ts` (rates over 100,000 pulls, pity, ten-pulls, the audit, refusals, dupes, the 50/50, the two-loss guarantee, a Focus change keeping it), the v5 save in `src/save/profile.test.ts`, pulling mid-run in `src/app/saves.test.ts`, `e2e/banner.spec.ts`._

### M5.4 Dupes ✅ (signed off by the owner 29 Oct)
P1–P5 for the banner four, applied in combat from the profile's dupe levels. Overflow past P5 converts to Pollen.
**Done when:** each dupe level has a scenario test, and a sixth copy banks Pollen instead.

_Built 29 Oct. A character's `dupes` (P1–P5) replace stats, passive, ultimate or a card (its variant) from each level up (`src/engine/dupes.ts`); a combat member carries her level, and the engine reads her only through `characterOf`. Two modifier kinds serve the capstones: `stacks` (Hester's longer Weak and Vulnerable, live in card text) and `stackLoss` with `on: 'enemies'` (Virelle's Bleed keeping its stacks). The banner four's levels follow `docs/notes/banner-kits.md`; Kibane's P3 is 12 × Essence (owner, 29 Oct: will do for now). A run keeps the party's levels from when it began (my call: a copy pulled mid-run counts from the next run), and its fights, max HP and card numbers use them. The Roster shows each character's level, and the character page shows her at it with all five levels listed. A sixth copy banks Pollen since M5.3. Dev builds take `?dupes=N` to try a level without pulling. Tests: `src/engine/dupes.test.ts`, `src/content/scenarios/dupes.test.ts` (every level), the run at dupe levels in `src/app/expedition.test.ts` and `src/app/saves.test.ts`, variant validation in `src/content/registry.test.ts`, the roster in `e2e/party.spec.ts`._

### M5.5 Levels, Memories and ascension ✅ (signed off by the owner 30 Oct)
Ducats and Faint, Clear and Vivid Memories. Level up on the character page spends Memories plus Ducats and refunds excess as smaller Memories; levels 10, 20 and 30 need an ascension (that Domain's material plus Ducats) to pass. Memories and Ducats bank at run end like the Blooms (doubled at Fruiting; per elite, 3 at most, on defeat); a won run's Boss gives one random material, never doubled. More team presets bought with Ducats, at a low cost that slowly rises (owner, 26 Oct; the costs are his to set).
**Done when:**
- tests prove the stats per level (level 1 is today's stats, so the golden replay is unchanged), the refunds, the ascension gates and the banking rules;
- a levelled character's card previews equal results in a scenario;
- the result screen lists Memories, Ducats and the material with the Blooms;
- a sixth preset can be bought with Ducats, and the next costs more.

_Built 29 Oct, with the owner's placeholder numbers (DECISIONS.md). Each level past 1 adds 2.5% of base HP, Attack and Defense, rounded (`src/engine/levels.ts`); a member's level is in combat state beside her dupe level, absent at level 1. The next level costs 100 × the level in EXP and 20 × it in Ducats; Memories pay smallest first, and a bigger one's excess comes back as smaller ones. At 10, 20 and 30 a character must ascend (1, 2, 3 of her Domain's material, now `DomainDef.material`, and 1,000, 3,000, 6,000 Ducats) to level on (`src/game/levels.ts`). The character page shows her level and what is banked, with Level up, To level N (as far as can be paid for) and Ascend; the Roster tags each level. A run keeps the party's levels from when it began, as it does dupes. A won run banks per normal fight 1 Faint Memory and 50 Ducats, per elite 1 Clear and 150, and for the Boss 1 Vivid and 500, all doubled at Fruiting, plus one random material, never doubled; a defeat or abandon banks the elite share, 3 at most; the result screen lists each. A sixth preset costs 500 Ducats and each after it 250 more. Each ascension gives 1 Purified Bloom, announced in a pop-up on the character page (owner, 30 Oct, at sign-off). Profile save v7. Dev builds take `?level=N`. Later, deeper and harder runs multiply Memories and Ducats (owner, 29 Oct). Tests: `src/engine/levels.test.ts`, `src/game/levels.test.ts` (costs, refunds, gates, ascension), `src/content/scenarios/levels.test.ts` (previews equal results at level), banking in `src/app/expedition.test.ts`, presets in `src/game/profile.test.ts`, the v7 save in `src/save/profile.test.ts`, `src/app/saves.test.ts`, and `e2e/party.spec.ts`._

### M5.6 Collection (owner playtest) ✅ (signed off by the owner 31 Oct)
**Done when:** the owner pulls, builds up a character and takes a party of his choosing through a run, and signs off.

## M6 tasks

Rules and readings are in `docs/notes/m6-depth.md` (answered by the owner 31 Oct, in his `docs/notes/m6-direction.md`).

### M6.1 Main menu and Options ✅ (signed off by the owner 6 Dec, in the M6.13 playtest)
A layout pass on the title screen as a main menu: Expedition, Trials, Roster, Banners (character, weapon), Inventory, Options, Exit. Ducats and Purified Blooms top right as icons with tooltips. Options holds Profile management: export, import, and Reset behind a ticked box, "RESET" typed and Confirm.
**Done when:**
- a test proves Reset leaves a new profile and no run;
- e2e opens every menu item, and Reset stays disabled until the box is ticked and "RESET" typed.

_Built 31 Oct. The title screen is now the main menu (`src/app/MainMenu.tsx`): the name and the menu down the left, the chosen team's front character large on the right, Ducats and Purified Blooms top right as icons (a stamped coin, a five-petal bloom) whose names show on hover or focus. With a run saved, Expedition opens on Continue and New expedition (which asks before abandoning); otherwise it goes straight to party select, whose button is now Start expedition. Banners opens Character banner and Weapon banner; Trials, Inventory and the weapon banner are marked "soon" until their tasks. Exit closes the window where the browser allows it, and otherwise says the tab can be closed. Options (`src/app/Options.tsx`) holds Profile management: the expeditions ended, Export and Import (moved from the title screen), and Reset, which deletes the profile and any run once the box is ticked and RESET typed. Tests: the reset in `src/app/saves.test.ts`, `e2e/menu.spec.ts`; the other specs load saves through Options (`e2e/menu.ts`)._

### M6.2 Inventory ✅ (signed off by the owner 6 Dec, in the M6.13 playtest)
Items carry tags; the inventory lists what the profile holds in a tab per tag.
**Done when:** content validation proves every item has a tag, and e2e opens each tab.

_Built 31 Oct. Each item (`src/content/items.ts`) has a tag (currency, memory or material), an icon and a line on what it is for. The Inventory (`src/app/Inventory.tsx`) has All, Currencies, Memories and Materials tabs; every item shows, dimmed at 0, with Purified Blooms among the currencies, and the chosen one's details beside the grid. Weapons get a tab with weapons. Tests: `src/app/items.test.ts` (every item the game uses is defined, tagged, drawn and described), `e2e/menu.spec.ts`._

### M6.3 Enemy levels and the model ✅
Enemies have a level that scales their HP and damage, shown as a small tag. `npm run lab` models party HP and damage output at levels 1–40 and enemy HP and damage at 1–50, and the Memories and Ducats needed to reach 40 against a per-depth reward multiplier. The owner sees the curves before they're final.
**Done when:**
- a level 1 enemy is today's, so the golden replay is unchanged;
- tests prove HP, intent damage and previews at a level;
- the owner has seen and agreed the curves.

_In progress 31 Oct. Combat state carries the enemies' level (`enemyLevel`, absent at 1), and an enemy's HP (encounter overrides, summons and later bars included), Shield and heals follow one curve and its damage another (`src/engine/levels.ts`), before the Bloom scale's percent. Enemy plates show "Lv N". Dev test fights take `?enemyLevel=N`. `npm run lab:depth` (`tools/lab/depth.ts`, sharing the lab's player in `tools/lab/play.ts`) models the party by level, the enemy curves and the reward multiplier. Its finding, that levels barely raise damage, and the choice it leaves are in `docs/notes/m6-depth.md`, "The depth model"; the curves in the engine are placeholders until the owner chooses. Tests: `src/engine/enemyLevels.test.ts`, `e2e/boot.spec.ts`._

_31 Oct, scaling (owner; `docs/notes/m6-scaling.md`): stats are the multiplier. Done: role growth with ascension steps, round-once pipeline, crit for the party, card numbers as stat ratios with a validation guard rail, Rapture's potency as a stored amount, enemy-applied Bleed and Poison on the damage curve. `npm run lab:depth` now models Average and Strong builds and fits the enemy curves; the proposed curves and where they miss the targets are in `docs/notes/m6-depth.md`, "The depth model". They go into the engine once the owner has seen them; then he plays a level-1 run and a level-40 party at Depth 40._

_31 Oct, retune (owner: every level-1 stat is a placeholder; reach the targets): level-1 Attack and Defense tripled, enemies retuned per enemy against the real encounters at Depth 1, and the fitted enemy curve put in the engine (`ENEMY_CURVE`). Real fights at Depths 1 to 40 take 2–3 turns (normal), 5.5–6 (elite) and about 11 (Boss). The table and where it misses the anchors are in `docs/notes/m6-depth.md`, "The depth model". Next: the owner plays a level-1 run and a level-40 party at Depth 40._

_Signed off 31 Oct: the owner played the retune and agreed the curves._

### M6.4 Depth tiers ✅ (signed off by the owner 6 Dec, in the M6.13 playtest)
Party select chooses a depth. A new profile's first run is at Depth 1, then 1–10 open; winning Depth 10 opens 11–20, and so on to 50. The run fields enemies at its depth's level and banks rewards at its multiplier.
**Done when:** tests prove the unlocks, the enemy levels in a run, and the banked multiplier; a run save keeps its depth; e2e starts a run at a chosen depth.

_Built 31 Oct. Party select has a Depth stepper showing the enemies' level and the Memories and Ducats multiplier, both the game's, and how to open more (`src/game/depth.ts`): a new profile has only Depth 1, any run opens 1–10, and winning Depth 10, 20, 30 or 40 opens the next ten. The profile keeps the depth chosen and the deepest won (save v8), and the run in progress's depth, so a run whose save is lost banks its share at that depth. A run's fights, the Boss included, field enemies at its depth's level; the map and the fight label show the depth. Banking multiplies a won run's Memories and Ducats, or a lost run's share, by 1 + 0.25 × (depth − 1), each rounded down, with a line saying so; Blooms and the material are unchanged (placeholder, from the model). Tests: `src/game/depth.test.ts`, the multiplier and enemy level in `src/app/expedition.test.ts`, `src/app/saves.test.ts`, the v8 save in `src/save/profile.test.ts`, `e2e/party.spec.ts`._

### M6.5 The bestiary ✅ (bands 2 and 5 signed off by the owner 1 Nov; bands 3 and 4 built from his picks; all of it signed off with M6, 6 Dec)
More normal enemies, elites and bosses, more of them opening deeper, drafted in `docs/notes/bestiary.md` for the owner's approval, with art he picks.
**Done when:** every new enemy has a scenario test, the encounter pools by depth are validated, and the owner has approved the roster and art.

_Drafted 31 Oct in `docs/notes/bestiary.md`, for the owner's answers: five bands of ten depths, each adding three normal enemies, two elites and a Boss (band 1 adds a crow flock), with seven questions._

_Revised 31 Oct after the owner's direction (`docs/notes/bestiary-direction.md`): bands 2–4 are the Thicket, the Lost Expedition and the Calyx, one rung further into the Bloom each. An enemy sprite stem in DESIGN.md (`--stem enemy`) briefs creatures. Band 2's options are generated for the owner's pick; then its enemies, scenario tests and fights are built._

_Band 2 built 31 Oct: the owner's picks in `src/assets/battle/`, its enemies and fights in `src/content/enemies/` and `src/content/encounters/thicket.ts`, opening at Depth 11 (pools by band in `src/game/labyrinth.ts`, `poolsAt`). Enemy Shield can go to the lowest-HP ally or the one with the most max HP, and intents name where Shield and statuses land and show "draw fewer". Tests: `src/content/scenarios/thicket.test.ts`, the pools in `src/game/labyrinth.test.ts` and `src/app/labyrinth.test.ts`. Next: band 3, starting with the Cocoon._

_Band 2 and the stage overlap signed off 1 Nov. Cocoon built: `status.cocooned` wards damage until the bearer's next action (`wardsDamage`), statuses land and tick through it, and volleys pass it by; the Cocooned Scout is in content without art or a fight yet (`?enemies=enemy.cocooned-scout`). Tests: `src/engine/wards.test.ts`, `src/content/scenarios/lost-expedition.test.ts`. Band 3's briefs are in `art/briefs/` and its options in `art/raw/`, for the owner's pick (sheets: `art/cut/band3-*-sheet.png`)._

_Band 3 built 1 Nov: the owner's picks in `src/assets/battle/`, its enemies in `src/content/enemies/` and its fights in `src/content/encounters/lost-expedition.ts`, opening at Depth 21. An enemy's summon room is now the most one intent brings, adding each summon in it (Call the Crew). Tests: `src/content/scenarios/lost-expedition.test.ts`. Next: band 4, the Calyx: briefs, then options for the owner's pick._

_Band 4's briefs are in `art/briefs/` and its options in `art/raw/`, for the owner's pick (sheets: `art/cut/band4-*-sheet.png`)._

_Band 4 built 1 Nov: the owner's picks in `src/assets/battle/`, its enemies in `src/content/enemies/` and its fights in `src/content/encounters/calyx.ts`, opening at Depth 31. The wide Pollinator stands small beside the Queen and the Pistil. Tests: `src/content/scenarios/calyx.test.ts`. Next: band 5, the source: briefs, then options for the owner's pick._

_Band 5 built 1 Nov, but for its second Boss: the owner's picks in `src/assets/battle/`, its enemies in `src/content/enemies/` and its fights in `src/content/encounters/source.ts`, opening at Depth 41. Two new ops: `foretell` (Ripen) and `wither` (the Husk's Burst). Tests: `src/content/scenarios/source.test.ts`. Next: the second Boss, the enthroned queen: the owner picks her art and approves her moveset, then she's built beside the Mother Root._

_Band 5's second Boss built 1 Nov: the Open-Hearted Queen (`src/content/enemies/open-hearted-queen.ts`) and her Heart-Buds, in the band's Boss pool beside the Mother Root, and always the Boss at Depth 50 (a band's `finale`, `poolsAt`). Her Vines are a status, and The Vines repeats a hit for each. Garden Husks that arrive together stagger: a summon's `stagger` status, and an encounter entry's starting `status`. Tests: `src/content/scenarios/source.test.ts`, `src/engine/ops/summon.test.ts`, the pools in `src/game/labyrinth.test.ts` and `src/app/labyrinth.test.ts`. Next: the owner plays band 5 and picks the Heart-Bud's sprite; then M6.6._

_Band 5 signed off 1 Nov. The Heart-Buds stay at 60 HP, and the Heart-Bud's sprite is 01 (DECISIONS.md). Next: M6.6._

### M6.6 Profile level and the profile page ✅ (signed off by the owner 6 Dec, in the M6.13 playtest)
Profile EXP from fights, elites, bosses, Trials, first Trial clears and SSR pulls, on an exponential curve to 50. Each level gives a Purified Bloom claimed on the profile page, which also shows wins, losses and enemies defeated. Ascensions need profile level 5, 10 and 15. Levels 25 and 50 give an SSR selector. A badge top left of the menu.
**Done when:** tests prove the EXP sources, the curve, claims, the ascension gates and the selector (pity untouched); e2e claims a level's Bloom.

_Built 1 Nov: `src/game/profileLevel.ts` (sources, curve, claims), the gates on `ASCENSIONS` in `src/game/levels.ts`, the SSR Selector in `src/game/gacha.ts` (`useSelector`), banking's `play` record for EXP and stats, the badge in `MainMenu.tsx`, the page in `src/app/Profile.tsx` (help behind a "?") and the Selector in the inventory, marked "!" (owner, 1 Nov). The numbers are placeholders (docs/notes/m6-depth.md). Tests: `src/game/profileLevel.test.ts`, `src/game/levels.test.ts`, `src/app/saves.test.ts`, `src/save/profile.test.ts`, `e2e/profile.spec.ts`. Next: the owner reviews the numbers and the page; then M6.7._

### M6.7 Trials ✅ (signed off by the owner 6 Nov)
A new boss per Domain, with art. Five tiers at levels 10–50, each paying its Domain's material (1, 2, 3, 3, 6) and first clears 1 Purified Bloom (3 for Tier 5). Winning a tier opens the next.
**Done when:** each boss has scenario tests, tests prove pay, first clears and unlocking, and the owner has approved the bosses and their art.

_Built 1 Nov: Trials' rules in `src/game/trials.ts` (tiers, pay, first clears, unlocking, EXP and stats, and `trialFight`); the four bosses and their adds in `src/content/enemies/`, listed by Domain in `src/content/trials.ts`, kits approved and fitted by the lab (`docs/notes/trials.md`); the Trials screen and its fight in `src/app/Trials.tsx`, from the main menu through party select, with Give up. Tests: `src/game/trials.test.ts`, `src/content/scenarios/trials.test.ts`, `src/app/saves.test.ts`, `e2e/trials.spec.ts`. Art: the four bosses are the owner's picks (4 Nov); the three adds are provisional. Tiers keep one moveset and any party may enter (owner, 4 Nov). Signed off 6 Nov, with the Hierophant moved to the middle slot and party Bleed and Poison counted in the HP bar's Incoming._

### M6.8 Weapons ✅ (signed off by the owner 15 Nov)
Designed in `docs/notes/weapons.md` (accepted 15 Nov): eight signature SSR weapons and two SR and two R per Domain, each a main stat and an effect, no levels (on trial), reinforcing +1 to +5 and salvage for Pollen. Equipping in team presets (owner, 15 Nov: a weapon once per preset), the character page tabbed (Attributes, Kit, Potential), the inventory's Weapons, SR and R pull results as weapons, the weapon banner with its own pity, and the banners' two tickboxes.
_Built 15 Nov. Engine: `WeaponDef`, a member's `weapon` (main stat in `characterOf`, effect held like a passive via `weaponOf`), modifier scope filters and an `on: 'party'` side (`src/engine/modifiers.ts`). Content: `src/content/weapons/`. Profile: `src/game/weapons.ts` (one entry per weapon with spares, reinforce, salvage, what a pulled copy becomes, the preset rules), save v12 (v11's copies migrate). Screens: `src/app/Roster.tsx` (character page, party select's weapon sub-slots), `src/app/Inventory.tsx`, `src/app/Banner.tsx`, `src/app/Weapons.tsx`. Lab: `npm run lab:weapons`. Tests: `src/content/scenarios/weapons.test.ts` (every weapon), `src/game/weapons.test.ts`, `src/save/profile.test.ts`, `e2e/weapons.spec.ts`. Rebuilt 15 Nov in presets with one entry per weapon, as the owner decided; the weapon picker previews the chosen weapon; every weapon has the owner's picked icon (`src/assets/weapons`, `npm run art -- gen <weapon> --stem icon`, `pick --icon`). Signed off 15 Nov; the SR-versus-signature gap is left for the balance pass._
**Done when:** every weapon passive has a scenario test, tests prove the weapon banner's pity is its own and the new pull results, and e2e equips a weapon.

### M6.9 Profile Shop ✅ (signed off by the owner 15 Nov)
Character dupes for 100 Pollen each, the starters' included.
**Done when:** tests prove a purchase and its refusals, and e2e buys a dupe.

_Built 15 Nov: `src/game/shop.ts` (`buyDupe`: an owned character's next Potential level for `DUPE_PRICE` Pollen, refusing a character not owned, one at her last level or without levels, and a short purse), the save action in `src/app/saves.ts`, and the Shop screen (`src/app/Shop.tsx`), from a new Shop item on the main menu, laid out like the inventory: owned characters as tiles, the chosen one's Potential levels and price, Buy after a confirm. Tests: `src/game/shop.test.ts`, `src/app/saves.test.ts`, `e2e/shop.spec.ts`. Pollen moved top right beside Ducats and Blooms (owner, 15 Nov). The starters' Potential levels (`docs/notes/starter-kits.md`, "Potential": the lighter set for Agathe, Maelia and Anthe, Leonora's draft; owner, 15 Nov) are content now, proved in `src/content/scenarios/potential.test.ts` and sold in the Shop. Isadora's P5 is now Rapt on every volley from a card (owner, 15 Nov). Signed off 15 Nov, with the starters' Potential and Isadora's P5._

### M6.10 Audio ✅ (signed off by the owner 27 Nov, with Options in tabs)
CC0 sound effects for cards, hits and the UI, with volume and mute in Options. Accessibility is out of the plan until there are real options to offer (owner, 16 Nov).
**Done when:** the settings persist and apply, and e2e plays a fight with sound muted.

_Plumbing built 16 Nov (`docs/notes/audio.md`): the cues and their timing in `src/app/sound.ts` (`cuesOf`, from the battlefield's beat starts and landings; any button clicks; banner results), a Web Audio mixer that plays whatever is in `src/assets/sound/` (a cue with no file is silent), volume and mute in the profile (save v13) and on Options. Tests: `src/app/sound.test.ts`, `src/app/saves.test.ts`, `src/save/profile.test.ts`, `e2e/sound.spec.ts`. The owner's picks from Kenney's CC0 packs are in `src/assets/sound/` (21 Nov; the note lists them); round 2 replaced enemy and fall (27 Nov). Accepted 27 Nov as sufficient for a first pass; to revisit later with music: map, normal, Elite and generic Boss tracks, and some Bosses' own (owner; map steps dropped by the owner, 24 Dec)._

Options in tabs (owner, 27 Nov): Profile (the backup and reset that were there) and Sound (volume, Mute all, and five kinds of sound muted one by one: interface, cards, combat, big moments, banners; save v14). Built 27 Nov, laid out like the inventory. Tests: `src/app/sound.test.ts` (`audible`), `src/app/saves.test.ts`, `src/save/profile.test.ts`, `e2e/sound.spec.ts`. Signed off 27 Nov after two fixes: one click when Options opens, and the kinds' descriptions all in lower case.

### M6.11a Card layout ✅ (owner, 28 Nov: done first, portraits paused)
The new card from the owner's mockup (`.external/card-mockup/`, a layout reference only: its art, portraits, ornaments and numbers are stand-ins). A card is 15 × 21 em, so one font size scales it. Down the left: the cost gem, the owner's medallion (her ultimate ring's face crop), her name plate and the Domain sigil, overlapping the art window. Then the wide art window, a centred title band, the tags and target line, and the rules on solid parchment. A held Ritual's gem turns gold at its current cost, with the printed cost struck in a badge. Frames are built in the UI from ornament pieces per Domain; Symptoms carry a Bloom emblem for the medallion. DESIGN.md "Cards" has the rules.
1. The layout in the game with placeholder art and frames, fanned in the hand. Owner signs it off at 1080p and at the smallest supported size (1280×600).
2. The ornament pieces for the four Domain frames and the party's, generated; the owner picks.
3. Card art: one Strike and one Defense picture per Domain (eight), and its own picture for every Transcend, Flavour, reward and generated card; the owner picks.
**Done when:** the owner signs off the layout, the frames and the card art in the hand.

_Step 1 built 28 Nov, waiting on the owner: `CardFace` in `src/app/CardView.tsx` and the card styles in `global.css`. First pass at 18px a unit; the owner found a raised card hid the next one, so the hand is now 15px a unit (225 × 315), a raised card grows to 1.3×, and the cards to its right move clear of it while those to its left keep their column in view (`fan.ts`, tested in `fan.test.ts`). Rewards stay at 18px, the kit page 14px. The left of the tags line holds tags only (Symptom, Transcend, Ritual, Exhaust, Retain, Fleeting), no Attack or Skill. Art is looked up by `src/stage/cardArt.ts` (`strike-<domain>`, `defense-<domain>`, else the card's ID; a dupe level's version shares its card's). The medallion and the ultimate ring share one crop (`.face-crop`). Frame pieces are separate elements (rim, rule, three corners, crest) waiting for ornament art. Screenshots: `art/cut/cards/`._

_Step 1 signed off 28 Nov (owner). Step 2 under way: kits from `art/briefs/frame-<frame>.txt` with the shared `frame-layout.txt` and the Ornament stem; `npm run art -- frames` cuts each into corner, crest and side (`tools/art/kit.ts`) and photographs the dev card gallery (`?cards`, `src/app/CardGallery.tsx`). Four options for each frame made 28 Nov, waiting on the owner's picks. The game draws a frame's pieces from `src/assets/frames/` (`src/stage/frameArt.ts`), the stand-ins until then._

_Owner feedback on the first pass, 28 Nov, done: the line under the title always holds a category (`cardCategory`, `src/engine/text.ts`) beside the target; keywords moved to a gold line at the foot of the rules; Transcend cards wear a raised crest above the top edge (a stand-in until each Domain's own is generated from its picked kit, `<frame>-transcend.png`)._

_Frames picked 28 Nov (owner): Flesh 01, Rapture 02, Spirit 04, Unbound 04, Bloom 04, in `src/assets/frames/`. Transcend crests: four per Domain from `art/briefs/transcend-<frame>.txt`, each generated with its picked kit attached as the set to match (`--ref`, the set note in `tools/art/prompt.ts`). Made 28 Nov (`art/raw/transcend-*`), waiting on the owner's picks._

_Crests picked 28 Nov (owner): Flesh 01 and Unbound 02, in `src/assets/frames/`. Rapture 05–08 (tentacles coiled around a central candle) and Spirit 05–08 (05–06 spread feathered wings, 07–08 nine fanned tails tipped with pale gold fire, in place of the shrine roof) made for comparison with 01–04, waiting on the owner._ Spirit 06 picked 28 Nov. Rapture 05–08 read as too suggestive (owner); 09–12 weave the tentacles between three candles._

_Step 2 done 28 Nov: Rapture 09 picked, so every frame and Transcend crest is the owner's (`src/assets/frames/`). Each Transcend card raised in the real hand at 1920×1080 and 1280×600: `art/cut/crests-hand-*.png`. Next, step 3: card art._

_Crests approved 28 Nov (owner). Options has a Visual tab (`Options.tsx`) with "Disable card frames" (profile v15 `visual.plainFrames`, `src/app/visual.ts` sets `plain-frames` on the page and `global.css` hides the ornament; `e2e/visual.spec.ts`). Step 3: the owner picks Strike and Defense; the builder picks the rest and the owner flags misses._ Card art stem in DESIGN.md; `npm run art -- cards` shows options on their cards (`?cards&art=`). Four options for each Strike and Defense made 28 Nov (`art/raw/card-strike-*`, `card-defense-*`), waiting on the owner; two options for each of the other 50 cards made 28 Nov, and the builder picked one each (`src/assets/cards/`; Quiet Prayer redone, its crossed talismans read as an X). `?cards&all` shows every card's picture at once (`art/cut/cards-all-*.png`). Waiting on the owner's Strike and Defense picks and his flags._ Owner, 28 Nov: the builder's picks accepted; Strike Unbound 04 and Spirit 03 in; Gauntlet Rake redone with five fingers (06); Flesh and Rapture Strikes redone (05–08) for his pick. Fevered Pulse and Sweet Rot no longer read "HP HP" without live numbers (a `[…]` part of a card template shows only after a number, `renderTemplate`)._

_Step 3 done 28 Nov: the owner's Strike (Flesh 05, Rapture 08) and Defense (Flesh 04, Rapture 04, Spirit 02, Unbound 03) picks are in, so every card has its picture; `cardArt.test.ts` fails if a card lacks one. Shots: `art/cut/cards-all-*.png`, `art/cut/cards/hand-*`. Signed off 28 Nov (owner); portraits resume._

### M6.11 Art pass ✅ (signed off by the owner 5 Dec)
Portraits, card art, battle backgrounds, map tiles, the title screen and banner screens, through `npm run art`; the owner picks.

_Battle backgrounds first (owner, 27 Nov; `docs/notes/battle-backgrounds.md`): one level floor in the lower 60% and the far wall's foot in a straight line across, so no actor seems to stand on a wall. `npm run art -- gen <scene> --stem scene` makes options; `npm run art -- stage` previews each with the real sprites at their feet positions. A biome per band of depths, with a pool for normal fights and elites and richer scenes for Bosses (owner, 27 Nov). All five bands' pools are in the game (the naves, the greener woods, the frozen camps, the petal chambers, the craters; `src/stage/scenes.ts`, `src/assets/scenes/`). Boss scenes have begun: the Hollow Abbess's, the Gathered Beast's, every run Boss and Trial Boss has its own. Six were removed after a sweep of the back slot's feet (owner, 27 Nov). Bloom-stage variants are dropped for subtle particle effects (falling pollen) after the art pass, with a Visual tab in Options to turn them off._

_Portraits next (owner, 27 Nov): they need a lot of care; colours and details must match each character. Maelia's options 01–08 are made (01–04 turned to the right with her gaze on the player, 05–08 facing the player, all kept); paused 28 Nov for M6.11a, with the owner's pick still to come. Resumed 28 Nov: `faces` now shows the card's medallion (3.3 em) in place of the old art window; at 44px the whole portrait is unreadable, so it shows the close crop there. Portraits are tight head-and-shoulders crops built for a circle (the ring and the card medallion). The owner then asked for the crop to centre on the head (weapon out, hood may be cut), favouring the turned 01–04: each source's head square is recorded in `art/heads.json`, `faces` and `pick --portrait` crop to it, and the battle sprite itself is a candidate. Maelia's portrait is 04 (`src/assets/portraits/maelia.webp`, loaded by `portraitArt` in `src/stage/art.ts`; the Gloomdrawn placeholder is gone). The other seven: four options each (`art/raw/portrait-<character>/`, head squares in `art/heads.json`). Picked 28 Nov: Agathe 01, Anthe 01, Hester 02, Isadora 04, Leonora 01. Virelle and Kibane re-cropped lower, then picked: Kibane 04, Virelle 01. All eight portraits are in._

_Map tiles next (owner, 28 Nov): a painted slab of floor per hex, one floor per band, with a symbol on a drawn gold-rimmed disc for each kind of tile and a painted party marker (`src/stage/mapArt.ts`, `src/assets/map/`); without art the map keeps its drawn colours and labels. The dev map gallery (`?maptiles`) shows every kind on each floor, and `npm run art -- maptiles` photographs the options. The Bloom stages on the map wait for the pollen pass. Picked 28 Nov: 01 for every floor, symbol and the lantern; Collapsing has cracks across the whole slab instead (`--stem overlay`, option 03). The party's tile is lit and gold-rimmed, and the lantern throws a soft flickering light (owner, 29 Nov). Map tiles are done._

_Title screen next (owner, 29 Nov): one painted backdrop behind the main menu, shaded on the left for the menu; the team's front character stays as her battle sprite; a painted gold flourish under the typed name (`src/stage/titleArt.ts`, `src/assets/title/`). Four backdrops of the Labyrinth's overgrown gate and four flourishes made 29 Nov (`art/cut/title-backdrops.png`, `art/cut/title-flourishes.png`). Picked 29 Nov: backdrop 02 and flourish 02; `titleArt.test.ts` fails if either is missing. The title screen is done._

_Banner screens next (owner, 29 Nov): a painted backdrop per Domain behind both banners, chosen by the Focus's Domain (on the weapon banner, the Domain of the weapon's wielder), shaded on the left and along the bottom; the weapon banner keeps its card and the faded wielder, and the results get no art of their own (`src/stage/bannerArt.ts`, `src/assets/banners/`). Without art the screen keeps its drawn glow. Four options per Domain made 29 Nov (`art/raw/banner-<domain>/`), photographed in the character banner by `npm run art -- banners`. Picked 29 Nov: Flesh 03, Rapture 03, Spirit 03, Unbound 04; `bannerArt.test.ts` fails if any character's Domain lacks one. The banner screens are done._

_Inventory item icons (owner, 29 Nov: overlooked; the builder makes and picks them, logical for each item): a painted icon for each of the eleven items, Purified Blooms included, in the style of the weapon icons, shown in the inventory and the currencies top right (`src/app/ItemIcon.tsx`, `src/assets/items/`). Each has two options (`art/raw/item-<name>/`): the coins are stamped with a five-petal flower, the Pollen is a linen pouch spilling pollen, the Memories are lockets holding a pressed petal (Faint pewter, Clear silver, Vivid gold with a whole rose), and the materials match their names (a stitched skin sac, a ribboned tendril, a porcelain shrine shard, a brass warden's badge); the SSR Selector is a sealed letter of invitation. `ItemIcon.test.ts` fails if an item lacks one._

_Falling pollen next (owner, 29 Nov: go ahead): pale, warm motes drift down and sway over the battlefield in Labyrinth fights, none at Dormant and more at each later stage (14, 26, 42, 60), most behind the actors and a few larger ones in front (`src/stage/pollen.ts`, drawn by Pixi on the stage's ticker). Trials and dev test fights have no Bloom clock, so none; none under reduced motion. Options' Visual tab has "Disable pollen effects" (profile v16 `visual.noPollen`). Dev builds take `?pollen=<stage>` in any fight. Tests: `src/stage/pollen.test.ts`, `src/save/profile.test.ts`, `src/app/saves.test.ts`, `e2e/labyrinth.spec.ts` (Flowering's 42), `e2e/visual.spec.ts` (none when off). Signed off 29 Nov (owner: feels good)._

_Bloom stages on the map next (owner, 29 Nov: go ahead): painted marks over the tiles (shoots, veins, petals, pods) were built and then dropped (owner, 4 Dec: they spoil the map's art); the art and briefs are gone with them, and git history keeps them. Instead the pollen falls over the map too, the same counts at each stage as over the fights, over the tiles and under the plaques and the tile tooltip, on a 2D canvas (`src/app/MapPollen.tsx`; `PollenField` in `src/stage/pollen.ts` moves the motes for both). "Disable pollen effects" (now under "Map and battlefield") and reduced motion turn it off there too. Dev builds take `?seen=all` to lift the layout fog. Tests: `src/stage/pollen.test.ts` (the motes never run out), `e2e/labyrinth.spec.ts` (42 at Flowering, 60 at Fruiting), `e2e/visual.spec.ts` (none when off). Signed off 5 Dec with the rest of M6.11 (owner)._

### M6.12 Balance ✅ (signed off by the owner 6 Dec)
A pass with the lab and the owner over depths, Trials and weapons. Targets agreed by the owner 5 Dec (DECISIONS.md). First the lab additions, which change no content numbers: `lab:depth` plays each band's encounters at its own depths with a party that can die (Average, and Strong: P2 with signature weapons at +0), for turns, worst turn and HP lost after Shield, and also against a party that hasn't made the ascension due at 10, 20 and 30; `lab:trials` plays each Trial boss at each tier's level; `lab:run` plays whole runs at Depths 1, 10, 20, 30, 40, 45 and 50 with the golden replay's explorer; `lab:weapons` measures loadouts in real encounters. The lab's simple player stays (it stands in for a low-skill player); from 5 Dec it puts survival first, blocking shown damage and firing ultimates (owner's D1).
**Done when:**
- every band's encounters at their own depths sit inside the agreed ranges. Turns: Average normal 2–3, elite 5–6, Boss 10–12; Strong about 1, 2–3, 4–5 (reported, not gated: owner's D3). Worst turn: normal 10–25% of party HP, elite 30–45%, Boss 40–60% and never above 60%. HP lost after Shield: 5–10%, 15–25%, 30–50%;
- whole runs at a depth equal to party level: the simple player wins 60–80% with an Average build and 90% or more with a Strong one; at Depths 45–50 (party level 40), Strong about 60%, the curve past 40 fitted to that, and Average about 5–15% accepted for now (owner's D2);
- Trials: Tier 1 at its level takes 8–10 turns, a real challenge but winnable; Tiers 2–4 play like a run Boss (10–12 turns, big hits 40–60%); Tier 5 is for Strong builds (10–12 turns);
- weapons, party gain over none: R set +8–15%, SR set +15–25%, signatures on their owners +25–40%, +5 at most 15 points over +0; a signature beats an SR set on its owner's party in damage and survival together;
- the owner has played Depth 1 with the starters at level 1; Depth 20 at level 20, P0, with an SR set; Depth 40 at level 40, P0, then Depth 50 at level 40, P2, with signatures; Trial Tier 1 at level 10, and the Kirin Oracle at Tier 4 or 5 with a Strong team, and agreed;
- PLAN, DESIGN, DECISIONS and the notes hold the final curves and numbers.

_Lab built and first measured 5 Dec; the owner answered D1–D4 the same day. Tuned 5 Dec (results in `docs/notes/m6-depth.md`, "Balance"): enemy steps at 11, 21 and 31; weak normal fights raised to 10%; run Bosses longer and softer; the costliest elites and their Poison trimmed; Trials toward a run Boss; damage past 40 7.5% a level; Bone Rosary 7%, Wax Candle 3.5%. Whole runs: Average 61–79% at Depths 1–40, Strong 98–100%; Strong 82% / 65% / 38% at 45 / 48 / 50. Still outside the ranges: elite HP lost (18–57%), Boss worst turns (34–39%), Average at 48–50 (1%), and the Starters' and Rapture's SR sets (+27%, +28%). From 5 Dec the lab measures every pairing of two Domains; Spirit then got Rites that hit every enemy and 2 Essence at combat start from Anthe's and Kibane's passives. All seven teams: Average 71–96% at Depths 1–40 (13% / 2% at 45 / 50), Strong 100% (83% / 50%). Flesh + Spirit at about 56–60% is accepted until the survival kits; the Rapture teams sit above the band, untouched (no heavy nerf for doing well). Dev builds take `?weapons=all` for the play sessions. Signed off 6 Dec (owner), with more balance passes to come as kits land, the survival kits above all, since they will change which parties are viable._

### M6.13 The owner's playtest ✅ (signed off by the owner 6 Dec)
**Done when:** the owner plays the deeper game and signs off.

_Signed off 6 Dec. The playtest covered a new player's path (menu, Options, a Depth 1 run, depth unlocks, the profile page and Inventory), Depths 20–50 and Trials, so it also signed off M6.1, M6.2, M6.4 and M6.6. M6 is done._

## Notes
- Numbers in fixture content are placeholders; tuning happens in M1–M2 with the owner.
- Open design items are recorded in DECISIONS.md; settle any new one with the owner before the milestone that needs it.
