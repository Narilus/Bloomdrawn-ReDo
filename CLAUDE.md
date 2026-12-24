# Bloomdrawn — working rules

A no-monetisation roguelike deckbuilding gacha. One builder (you), one owner (the project owner), who plays every milestone and signs off feel.

## Read first
- `PLAN.md`: current milestone and task, with "done when" lines. Update it as tasks finish.
- `docs/DESIGN.md`: what the game is. It wins every conflict.
- `docs/ARCHITECTURE.md`: how it is built.
- `DECISIONS.md`: append-only log. Add a line whenever the owner decides something.
- `HANDOFF.md`: the current session's handoff (state, the job, a fresh-session prompt) and, at the bottom, the one-time background on why things are this way.

If code and docs disagree, fix whichever is wrong in the same commit. Don't create other planning documents. A one-page note in `docs/notes/` is allowed only for a task with real unknowns.

## Commands
- `npm run dev`: run the game.
- `npm run check`: typecheck, lint, unit tests. It must be green before every commit.
- `npm run e2e`: Playwright smoke tests and screenshots. Run it before milestone hand-off. GitHub Actions runs `npm run check` and `npm run build` on pushes and pull requests (`.github/workflows/check.yml`); e2e stays local.
- `npm run desktop`: build the game and run it in the Electron shell. `npm run package`: the Linux AppImage and Windows portable `.exe` in `release/`. `npm run e2e:desktop`: the desktop smoke test; run it before packaging a release.

## Code rules
- `src/engine` is pure. No imports from game/content/stage/app, no DOM, no `Math.random`, no `Date`. Randomness comes only from named seeded streams in state.
- The engine never branches on content IDs or character names. Behaviour lives in operations; content is data.
- The UI never calculates damage, costs, targets or rewards. It shows engine previews.
- State is plain JSON. Saves store IDs, never objects.
- Prefer the simplest thing that works. No speculative abstractions, no frameworks-within-the-framework.

## Tests
- Tests prove rules: operations, kit scenarios, invariants, golden replays, content validation.
- **Never weaken, skip or delete a test to make it pass.** If a test is wrong, fix it deliberately and say why in the commit message.
- No acceptance harnesses, checksum locks, audit loops or agent-run "feel" tests. Playwright is for boots, layout and screenshots, and stays small.
- Hardening is bounded: fix bugs that tests or play actually found.

## Feel
Only the owner can sign off feel. When something feels-related is ready, give him the exact command and what to try ("drag a card past the line, cancel with right-click, spam Strike 10×"). Then wait for his verdict. Don't iterate on feel alone in a loop.

## Art and writing
- Every art note is drawable: a concrete noun, a material, a body part or prop, and a colour.
- Image prompts are the prompt stem from DESIGN.md plus the brief. **Domain names never appear in prompts.** Flesh is exempt in the prompt checker, because it is also the house material (`tools/art/prompt.ts`).
- **Banned words:** shimmer, fractal, echo, refraction, mirror, liminal, cosmic, ethereal, impossible geometry, pressure, "wrongness", otherworldly.
- Never in images: starfields, underwater scenes, crystal sparkle, neon, glitch effects, text.
- Images come from `codex exec` (owner's ChatGPT login) through `npm run art` (`tools/art/`): `gen` finds Codex through `CODEX_BIN`, then `PATH`, then the Windows app's default install, and writes options and their prompts to `art/raw/<character>/`; `prompt` prints and validates the exact prompt without calling Codex; `import` adopts PNGs generated elsewhere into `art/raw/` with the same prompt file; `cut` removes the background into `art/cut/` (not committed; rebuild it from raw), `sheet` lays cuts out at in-game height (into `art/cut/<character>-sheet.png`), and `pick` stores the owner's choice in `src/assets/battle/` at the standard 1024px height. Raw option images are ignored by git; their prompts aren't. Every `pick` force-adds its raw option (`tools/art/keep.ts`), so commit it with the pick: only picks are kept, and unpicked options stay on this machine. `art/raw` is left out of GitHub's source archives (`.gitattributes`). Briefs live in `art/briefs/`. The owner picks. Portraits attach the character's battle sprite with `--like`, so the sprite decides her colours and details, and `faces` sets each option beside the sprite at the sizes the game shows it, cropped to the head square recorded for it in `art/heads.json` (the ring and medallion show only that square; the battle sprite itself can be an option too). Card frames come from kits of pieces (`--stem ornament`): `frames` cuts each kit and shows it on real cards in the dev card gallery (`?cards`), and `pick --frame` stores the owner's pieces. Card art (`--stem card`, briefs `art/briefs/card-<name>.txt`): `cards` shows each option on its own card in the gallery, and `pick --card` stores it in `src/assets/cards/`. Map art (`--stem floor` for a band's floor, `--stem mapicon` for a tile's symbol or the party's marker, briefs `art/briefs/map-*.txt`): `maptiles` shows them in the dev map gallery (`?maptiles`), and `pick --map` stores them in `src/assets/map/`. Title screen art (`--stem title` for the backdrop, `--stem flourish` for the ornament under the name, briefs `art/briefs/title-*.txt`): `titles` photographs the main menu with each option in place, and `pick --title` stores them in `src/assets/title/`. Banner backdrops (`--stem banner`, one per Domain, briefs `art/briefs/banner-<domain>.txt`): `banners` photographs the character banner with each option behind a Focus of its Domain, and `pick --banner <domain>` stores it in `src/assets/banners/`. Inventory item icons use the weapon icon stem (briefs `art/briefs/item-<name>.txt`), and `pick --item` stores them in `src/assets/items/`. The desktop app's icon (`--stem appicon`, briefs `art/briefs/app-icon-*.txt`) is shown to the owner at 256, 64, 32 and 16 px on dark and light grounds (a sheet in `art/cut/`, made with `magick`; no tool command yet), and `pick --appicon` stores it as `desktop/icon.png`.

## Working style
- Small commits that each leave the game building and playable. Push when green.
- When stuck on the same error twice, stop. Write down what you tried and ask, rather than looping.
- When you discover a mistake you or a previous agent keep making, add it to **Known traps** below so it isn't repeated.
- Ask the owner about open design questions. Don't invent rules, and don't revive numbers from the old repos.

## Known traps
- The old repos' DESIGN.md files were altered by agents and their numbers are wrong. Use `docs/DESIGN.md`.
- Rapture is never aquatic (no fish, fins, scales, coral). Unbound is never cosmic.
- Battlefield lunges always start from the actor's fixed home point, and a new lunge cancels the one in flight. Otherwise rapid play drifts sprites.
- The hand fan is recomputed from hand order on every change, never offset incrementally.
- TypeScript stays on 6.0.x until typescript-eslint supports 7 (its peer range is `<6.1`).
- Bumping `@playwright/test` needs `npx playwright install chromium` afterwards; there is no system Chromium on this machine.
- Headless Chromium renders WebGL with SwiftShader (~6 fps with the Pixi stage) unless launched with GPU flags. `playwright.config.ts` passes them; reuse them in any ad-hoc browser script.
- `codex exec` reads piped stdin until EOF, so in a tool shell it hangs forever. Always run it with `< /dev/null`.
- `pkill -f <pattern>` inside a tool shell also matches that shell's own command line and kills it (exit 144). Kill by PID, or use a pattern that can't match the calling command. `pgrep -f` has the same catch: an `until pgrep -f …` wait loop finds itself and never ends. Wait on the PIDs (`wait`), or on output files, instead.
- Several `codex exec` runs at once can each reply with another run's image path. Find the image by the run's own thread ID (`--json`, then `generated_images/<thread>/`), as `tools/art` does.
- Chroma-key backgrounds leak the key colour into see-through parts (membrane holes, lace). Ask for a transparent background (the default); its alpha is a clean soft matte. Use `--bg blue|green` only if transparency fails.
- The Pixi canvas must never sit inside a CSS transform or at a fractional position: the browser resamples it and the whole stage goes soft. It lives in a screen-space layer sized to whole device pixels, and Pixi scales its own content (`Frame.tsx`, `StageView.tsx`).
- Tearing down the battlefield: stop the Pixi app, stop every Motion animation, wait two frames, then destroy. Motion still flushes values queued for the current frame after `stop()`, and one write to a destroyed sprite kills Motion's shared loop, freezing all animation including the hand (`StageView.tsx`, `Actor.ts`, `e2e/restart.spec.ts`). Stopping an animation also resolves its `finished`, so a `finished.then` that destroys a Pixi object must do nothing once teardown has begun (`Actor.popup`).
- Don't let the GPU shrink sprite art: bilinear aliases and mipmaps blur. `Battlefield.fitTo` resamples each sprite to its exact on-screen size (area average plus a light unsharp mask) and redoes it on resize.
- To check that a test catches a broken rule, copy the file aside and restore the copy. `git checkout -- <file>` restores the last commit and throws away uncommitted work.
- React StrictMode mounts effects twice in dev, and an async cleanup can finish after the remount. Cleanups that clear shared refs must check the ref still holds their own object (`StageView.tsx`), or the live canvas stops resizing. Browser checks that load each size fresh miss this; resize live (`e2e/resize.spec.ts`).
- An effect that skips its first run with a `useRef(true)` flag still runs on StrictMode's second mount, so "save when this changes" fired on open with nothing changed (a double click sound in Options). Save from the change handler instead (`Options.tsx`).
- Art sheets for the owner go in `art/cut/`, never a session scratchpad or `/tmp`: he opens them from the repo, and scratch folders vanish.
- Chromium's `scrollIntoView` now returns a Promise, so `useEffect(() => el.scrollIntoView())` hands React a cleanup that isn't a function and the screen crashes ("destroy is not a function"). Give such effects a block body (`Roster.tsx`).
- The prompt check refuses banned words and Domain names even inside a "no …" clause ("No fish", "spirit-fire"), and `gen` stops before any image is made. Say "nothing from the sea" or "pale gold fire" instead.
- `npm run check ...; git commit ...` in one shell command commits even when the check fails, since `;` doesn't stop on a failure. Run the check on its own and read the result, or chain with `&&` Piping the check through `grep` or `head` hides its failure too (`npm run check | grep … && git commit` commits, since the pipe's status is grep's): run it on its own before any commit. The same goes for `git add …; git commit`: a `git add` that fails (for instance on a path already removed with `git rm`) stages nothing, and the commit still runs with whatever was staged before (19 Dec). Chain them with `&&`.
- An operation that changes several HP or Shield values before returning its events must return `vitals` for each event (`volley.ts`). Otherwise every event carries the final HP, so bars jump ahead of the hits. Victory is judged on the first event whose vitals show every enemy at 0, which is the killing hit, not the fall; the rest of that operation's events are still recorded before `combatEnd` (`resolve.ts`), so an engine test of a win must expect the last enemy's `enemyDefeated` (19 Dec: the last enemy never fell on screen).
- A new character's battle sprite drifts from the house HD pixel-art style (flat shading, no filigree) when generated from the brief alone; the owner rejected Marguerite's for it (12 Dec). Generate with an existing sprite as the style reference: `gen <character> --ref src/assets/battle/<a Domain-mate>.png`. The flowers and vines the style adds are wanted, even on Untouched characters, unless the owner's direction for the character says otherwise (19 Dec: a kit free of the Bloom gets none; his direction beats the baseline). The reference also sets proportions, so for a figure unlike the reference's, use one of her own options he liked as the `--ref`.
- Art that shows a character or her weapon must keep continuity with her picked battle sprite; the owner checks counts (vials, buttons, buckles) and placements (where a stitch runs). Weapon icon briefs written before the sprite existed drew a different weapon (13 Dec). Rewrite such briefs from the sprite and generate with `--like src/assets/battle/<character>.png`, then compare every option with a crop of the sprite (`magick … -crop`) and say which fail before showing them.
- The desktop build needs relative asset paths (`--base ./`, in `npm run desktop:build`). With root paths, Pixi resolves `/assets/x.png` against `app://bloomdrawn/` as `app://assets/x.png`, a different origin, and the battlefield is empty while the HUD looks fine.
- electron-builder packs the repo's production `node_modules` when the app folder has none of its own, doubling the archive. `electron-builder.json` excludes them; the game needs none at runtime.
- Checking feet on a side-on sprite: a foot's big toe is on its inner side, toward the other foot. With both feet pointing the same way, the nearer foot shows its outer edge (little toe toward the viewer) and the farther foot its inner edge, arch and big toe. Which leg is nearer, and which leads, depends on the stance: work it out from which leg overlaps the other and from the hips, never from a fixed left/right rule. The builder passed Aranea's 05-08 with the far foot showing its outer edge, then flagged Sabina's correct feet with a blanket rule (owner, 21 Dec). Check hands finger by finger at full zoom too: the owner found a fused index finger and thumb the builder had passed.
- Vitest 5's persistent module cache (`fsModuleCache`) kept a module's `import.meta.glob` results from before new files existed, so tests didn't see art added to `src/assets/`. It is off in `vitest.config.ts`; keep it off.
- `npm run art -- cards` (and the other gallery commands) show only the registry's cards, so a kit still staged in `content/upcoming/` fails with a bare timeout waiting for `.card-gallery-option`. The commands pass the shell's environment to their own dev server: with the staging setup in place, run `VITE_UPCOMING=1 npm run art -- cards …` (22 Dec).
