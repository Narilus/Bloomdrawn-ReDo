# DECISIONS

An append-only log. One line per decision: date, what was decided, and why if it isn't obvious. DESIGN.md and ARCHITECTURE.md hold the current rules; this file records how they got there. Superseded entries are struck through, never deleted.

## 2026-10-18 · Planning session (owner + Claude)

### Process
- Fresh start. Gloomdrawn, Bloomdrawn TS and Bloomdrawn-Unity are lessons, not a codebase. The old DESIGN.md files are not trusted for numbers.
- One continuous builder (Claude). Cheap-model delegation comes later, and only for pattern-copying chores; it is mechanically blocked from editing tests. No auditor agents.
- Planning files: PLAN.md, DECISIONS.md, a one-page CLAUDE.md, plus a one-page note only for real unknowns. No per-task contracts, worklogs, acceptance locks or role pipelines.
- The owner signs off feel and anything subjective. No agent-run feel acceptance.
- Machine: CachyOS for development; Windows 11 later for wrapper testing.

### Stack
- TypeScript strict. The pure rules engine has no framework, no browser APIs, no Math.random and no Date.
- Content is typed TS data validated with Zod, JSON-shaped so a future authoring tool can read and write it.
- React for UI and input; Motion for all animation, including Pixi actor properties.
- PixiJS v8 for the battlefield, mounted directly (no wrapper). Chosen over Phaser for best result with React and Motion; the M0 spike checks feel, not the choice.
- Vite as a single package with an import-boundary lint rule. Vitest for rules; Playwright for smoke tests and screenshots.
- Saves are versioned JSON in IndexedDB via idb-keyval, with a persistent-storage request, the previous good save kept, and export/import. No encryption: cheating is the player's business.
- Desktop wrapper (Tauri or Electron) decided later.

### Engine
- Commands are validated, then run as operations through a FIFO queue. Operations use one modifier pipeline and raise events, and events dispatch triggers.
- Trigger order is fixed: source, party slot, relic acquisition order, enemy slot.
- Victory and defeat are checked after every event.
- Chain depth cap is 8. A capped chain drops its remaining operations and logs it quietly. A trigger cannot re-fire from its own chain.
- Amounts are typed formulas. Domains are plug-in modules.
- Custom operations are allowed as a bounded escape hatch. One is promoted to the shared library once two kits need it.
- Card text: simple cards use generated text. Complex cards, ultimates and passives use authored templates with bound number slots, and a test fails raw numbers in authored text.
- Presentation uses an event-to-animation registry with defaults, so content is playable before art exists.

### Combat
- 6 base Mana, raised by relics and builds.
- Draw to 5 at turn start, maximum hand 10.
- Cost bands: Strike 1, Defense 1, Transcend 3–5, Flavour A and B 2–5.
- No extra turns or bonus action phases.
- Shared party HP is the sum of Max HP. HP carries between fights; Shield doesn't.
- Ultimate gauges persist across the run; banking them for elites is intended.
- Transcend is once per combat, and its ultimate upgrade lasts that combat only.
- Skill levels raise numbers only. Each card, the ultimate and the passive level individually.
- Rituals show a Ritual tag and a cost field marking the reduction. ~~Candle marker~~ dropped.

### Domains and identity
- Domains:
  - Flesh (Caro): Embryo, DoT.
  - Rapture (Aequor): Tentacles and volleys. Renamed from Abyss; Lovecraftian cult, never aquatic.
  - Spirit (original): Essence and held Rituals.
  - Unbound (Chaos): no resource, utility. Renamed from Void; never cosmic.
- The Bloom is a flesh-flower from space that remakes living things (Annihilation's Shimmer as the reference).
- Each character has a Bloom relationship: Embraced, Grafted, Resisting or Untouched. Theming is looser for Spirit and Unbound, so they don't all look the same. There is an anti-sameness rule within each Domain.
- Launch roster (8):
  - Starters: Maelia (Flesh), Agathe (Rapture), Anthe (w, Spirit), Leonora (Unbound).
  - Banner: Virelle, Isadora, Kibane, Hester (w).
  - Thalassa and Nerissa are retired. Shiori is a post-launch candidate.
- Art direction is "pastel subjects on dusk grounds"; this supersedes all-pastel. Palette, prompt stem, banned words and never-list are in DESIGN.md.
- Domain names never appear in image prompts.
- The OpenAI concepts are mood and rendering references only.

### Run
- Free-roaming hex Labyrinth with tiles: Path, Normal, Elite, Boss, Event, Shop, Camp, Symptom, Collapsing.
- Fog of war: layout within 2 tiles, contents when adjacent, landmarks visible from further away.
- The Bloom clock ticks on fights, Events and Camp use (lean). Walking, Shops and Symptoms don't tick it.
- Camps are one-use, and the player may step off without using one.
- Symptoms show their exact card, fire once, and don't tick the clock.
- Collapsing tiles are never needed for the main route; a validator checks this.
- The canonical temptation loop follows the owner's diagram.

### Meta and gacha
- The Morimens-style RPG layer is kept: levels, EXP bank, ascension, skill levels, dupes, weapons, depth tiers with power bands. No stamina, ever.
- Gacha:
  - SSR 3% / SR 15% / R 82%.
  - Hard pity at 30, reset on every SSR. **No soft pity.**
  - Featured 50/50, guaranteed after two losses; worst case 30/60/90. The loss count resets on obtaining the featured character.
  - Ten-pull guarantees SR+. Featured and Standard pity are tracked separately and carry over.

### Combat screen
- Party on a diagonal from bottom-left (front) to top-right (back), drawn front-last.
- Portraits and Domain counters top left; relics top centre; enemies right; hand bottom centre; Mana and piles bottom left; End Turn bottom right.
- The Bloom clock is shown on the map screen only.
- Idle breathing; lunge from a fixed home point, where a new lunge cancels the one in flight; recoil on hit. Skipping never reorders results.

### Art tooling
- Claude has no native image generation. Use `codex exec` (Codex CLI, owner's ChatGPT login) for concept work, and an OpenAI API key plus a script for bulk later. Claude writes prompts from the style guide and reviews the outputs; the owner picks.

## 2026-10-18 · M0 feel spike

- Owner signed off the M0.5 feel spike: "All expected animations play, keybinds work and the card feel is extremely smooth." PixiJS + React + Motion confirmed as the presentation stack.
- Hand interaction as built is the baseline: drag past the play line arms; single-target cards aim with an arrow; release over an enemy casts; drag back, Esc or right-click cancels; click-select then click an enemy; 1–0 select, Enter confirm, ←/→ change target, E ends the turn.
- Battle sprites are side-view battlers in an HD pixel style, cut out from their background (owner, 18 Oct). DESIGN.md gains a battle sprite stem for them.
- Agathe's battle sprite is Agathe-02. The other options are kept as possible skins or alternate characters (owner, 19 Oct).
- Sprites must stay crisp at every window size; store them large and downscale in game rather than at a small fixed pixel height (owner, 19 Oct).
- Starter battle sprites: Maelia-02 (softer face, better hair), Anthe-03, Leonora-02 (Leonora-03 a very close second). Bloom-Rib Hound: 02. Keep every other option (owner, 19 Oct).
- Starter kits approved as drafted in `docs/notes/starter-kits.md`, names included (owner, 19 Oct).
- Ultimate charge: Strike and Defense charge their owner's ultimate; other cards charge only if their text says so; Transcend cards give a chunk of around 30–40 (owner, 19 Oct).
- Rapture damage-per-hit increases (Censer Rite) last the whole combat, so Tentacle damage ramps over a fight (owner, 19 Oct).
- A card repeated by Bud Cutting charges its owner's ultimate once. Ritual costs bottom out at 0 (owner, 19 Oct).
- M1 task breakdown agreed (owner, 19 Oct).
- The M1 slice fight starts every ultimate gauge at 70, as if mid-run, so each ultimate can fire in one fight. Charge numbers stay as approved (owner, 19 Oct).
- M1 playtest (owner, 19 Oct): "more or less a complete success". Shield blocks Poison. HP bars move as each hit lands, not at End Turn. Each Domain gets one HUD badge (Tentacles reads as the total, with count × damage per hit). Keep the one-by-one damage ticks.
- M1 signed off: the starter four against the Bloom-Rib Hound, with the playtest fixes and the HUD icon set (owner, 19 Oct). Portrait art is for later.
- M2 content approved as drafted in `docs/notes/m2-content.md`: Transcend cards, enemies and encounters, relics, and the three-fight gauntlet as the M2 test (owner, 19 Oct).
- Status timing: enemies' statuses tick at the end of the party's turn (after Tentacles); the party's tick after the enemy phase; turn counts drop at the same moments (owner, 19 Oct).
- Bleed bypasses Shield, to set it apart from Poison (owner, 19 Oct).
- Debuffs on the party side apply to the whole party (owner, 19 Oct).
- Enemy buffers use Shield and heal for now; damage-multiplying enemy buffs are wanted later (owner, 19 Oct).
- Enemy sprites are generated during M2 (owner, 19 Oct).
- Ideas the owner raised for later, not yet decided: a skin selection; Transcend optionally changing a character's sprite (Maelia-03, with the exposed legs and pregnant body, fits that); enemies drawing alternate skins from their numbered sprites (owner, 19 Oct).
- A later balance pass may add more sources of ultimate charge, so "battery" characters become a team-building role (owner idea, 19 Oct).
- M2 playtest: turn-limited statuses (Vulnerable, Weak) count down only on their bearer's own turn, at its end. This corrects the earlier timing line, which had them drop at the end of the other side's turn. Poison and Bleed damage keep their timing (owner, 19 Oct).
- Superseding the line above (owner, 19 Oct: "if an enemy is going to make the party vulnerable, it should not expire until the end of the next enemy turn... it technically goes both ways"): a turn-count status counts the turns where it matters (Weak: its bearer's own turns; Vulnerable: the other side's turns, when it is hit) and loses one at the end of each, except the turn it landed in. So Vulnerable 1 from an enemy lasts through the next enemy turn; Vulnerable 1 from the party lasts the rest of that turn and the next party turn; Weak 1 either way covers the bearer's next turn.
- The enemies' turn is one moment (owner: "all those enemy actions during the applying turn happened simultaneously"): a status an enemy applies takes hold after that enemy turn, so it never changes another enemy's action in the same turn (owner, 19 Oct).
- M2 signed off: the gauntlet with statuses, Transcend, the enemy roster and sprites, relics and run-persistent ultimates (owner, 19 Oct).
- M3 draft answered (`docs/notes/m3-labyrinth.md`, owner, 19 Oct): the board size is the baseline to test. Walking stops on every fight and choice tile (fights, Events, Shops, unused Camps, unpaid Symptoms), and the route is shown and walked step by step. Fog reveals layout and contents within 2 and keeps everything discovered; a Boss direction helper comes with a clock stage (Flowering). The clock as drafted, with no HP loss at Fruiting. Shops always offer one relic of each tier. Camps offer Rest only, and Symptoms stay for the run. HP costs on Symptoms and in Events are a share of current HP, with live numbers in the text.
- Open: Fruiting's pressure ("the Bloom closing in"): pods on path tiles, remaining fights turning elite, or both.
- M3.3 map feedback (owner, 19 Oct): fog reveals layout within 3 and contents within 2, so you can see whether a tile leads on or is a dead end. The map view stays centred on the party's tile, so the board's shape doesn't give away the Boss. A Victory panel listing rewards after a won fight, and an Obol counter, come with Obols (M3.5).
- Fruiting's pressure is pods (owner, 19 Oct): from Fruiting on, marked pods appear on path tiles near the party as the clock ticks, and stepping on one starts a fight. This settles the open line above.
- When statuses take hold (owner, 20 Oct): a status an enemy applies during the enemy turn, buff or debuff, takes hold and starts counting only once that turn is over, so shown damage never changes against you mid-turn. Everything else takes hold at once: statuses the party applies (they are part of your combo, even a relic reacting during the enemy turn) and an enemy's stated reaction during your turn (such as "when struck, apply Weak"). Vulnerable stays available to both sides.
- Status tooltips state only the effect ("Takes 50% more damage."), not the turn-count mechanics (owner, 20 Oct).
- M2 enemy sprites: Root-Mat-01, Censer Acolyte-02, Pod-Thrower-01, Seedling-02, Lantern Surveyor-01, Thorn-Wall Matron-01, Hound Mother-01, Bloom-Rib Whelp-02. Pod-Thrower-02 and Seedling-01 are as good and would make visual variants (owner, 19 Oct).
- Fruiting's pressure is Bloom nodes, not pods (owner, 20 Oct, after playing M3.4): pods every tick turned single-lane paths into a slog. From Fruiting on, Bloom nodes appear on path tiles near the party, ideally ahead, roughly one per 6–10 tiles walked. Landing on one forces a choice, and the node is used up: a fight from the normal pool, a 50/50 gamble to lose or heal 10% of current HP, or taking a Symptom card. Choosing doesn't tick the clock. Built in M3.6 with Symptoms; until then Fruiting is +50% enemy strength only. This replaces the pods line above.
- Run rewards, for when meta rewards arrive (owner, 20 Oct, provisional): a won run gives 5 pulls among its rewards, and winning at Fruiting doubles the run's rewards (10 pulls). The bonus goes by the stage at the Boss win.

- M3.5 signed off: Obols, the Victory panel and Shops as built, including Fruiting's +50% Obols, Shop stock rolled on first entry, the Obol counter under the party HP and no Mend at full HP (owner, 21 Oct).
- M3.6 signed off: Camps, Events, Symptoms and Bloom nodes as built, with the choices made without him accepted: an Event is a forced choice once entered, every Event choice ticks the clock (the Gardener's shears once more), Rest can't be used at full HP and heals only up to full, an Event's random relic may also be on sale in a Shop, the Event scene text stands as drafted for now, and rarer Events wait until they are written. The Symptoms plaque lists each card once with its count (owner, 22 Oct).
- M3 signed off: the whole Labyrinth run as built, from the entrance to the Boss tile with Run again (owner, 23 Oct).

- M4 draft answered (`docs/notes/m4-run.md`, owner, 24 Oct): elites give a relic only, no card. Card offers come from the party's own Domains plus Unbound's card always, and a generic card goes to a random eligible owner. No cards in Shops and no rarities; a once-per-Shop sell (remove a card for 45 Obols) is allowed now or later. The draft reward cards are a provisional yes. The Hollow Abbess at 400 HP as two HP bars with blips for the bars to come; emptying a bar makes her immune for the rest of the party's turn, and her next intent is a Rouse that clears her statuses and starts the next phase. The Bloom doesn't scale bosses; Fruiting may give a Boss a third or a different phase instead, with Bloomed art as a nice-to-have. Defeat or abandon banks 1 pull per elite beaten (3 at most for now) and nothing for a run quit before any progress. An unreadable save ends as an abandon and banks its share. Export/import and the sell are the builder's call.
- Hollow Abbess sprite: 01 (the better body). 03 has the better head and cowl and must be kept: it stays in `art/raw/hollow-abbess/` (owner, 24 Oct).
- Card text charges "its owner's ultimate", not "her ultimate", since a card's owner can't be assumed (owner, 24 Oct).
- The Hollow Abbess was not dangerous (owner won on 194 of 210 HP, 24 Oct): raise her damage a little, and give her adds of her own that are tougher than the Acolytes and get in the way (debuffs, Shield or healing for her). A later Boss might threaten through Poison stacking or summons that apply it.
- Root-Sworn Novice sprite: 02. All four options are kept in `art/raw/root-sworn-novice/`, since alternate art may be loadable later (owner, 24 Oct).
- The Hollow Abbess's draft was closer, but the owner still won on full HP thanks to a timely ultimate: another small damage raise, then move on; more balance passes can come later (owner, 24 Oct).
- M4.3 and M4.4 signed off: banking, the result screen, the title screen, save and resume, Abandon, and export and import as built; all his test steps passed (owner, 25 Oct).
- M4 signed off: a full run won, quit and resumed. A repeated Promissory Note once gained only 4 Mana and 2 debt in his play but doubled in a later run; he'll watch for an edge case (owner, 25 Oct).

- M5 draft answered (`docs/notes/m5-collection.md`, owner, 25 Oct): any four owned characters make a party. Standard banner only in M5; Featured banners later are picked freely from a menu, with no rotation. Before weapons, SR results give ascension materials and R results give EXP items and money. A new profile starts with 10 pulls and the current one keeps its own. Levels 1–40 with ascension at 10, 20 and 30 as placeholders; more stats (critical rate and damage) later. The starters never enter a banner: pulls give a "dust" currency (more for a lost 50/50) that buys specific characters' dupes, theirs included, in a shop; until the shop exists, it and dupe overflow are counted and migrated. EXP and money bank at run end like pulls, with the same defeat share. Ascension materials come mainly from Domain Trials (direct-to-boss fights in Domain and difficulty tiers, no map, nothing on defeat, ~~tier 1 easy but not impossible at level~~ tier 1 a real challenge but not impossible at level, corrected 5 Dec), and on the side as a random material, generally one, for a won run's Boss, not doubled and not on defeat. Profile level waits for M6. Names should be in-universe: pulls such as Purified Blooms, money Marks or Ducats, small, medium and large Memories, Flesh Sac, Rapture Tendril, Spirit Shard and Unbound Badge, and a dust such as Bloom Pollen or Nectar.
- Banner kits reviewed (`docs/notes/banner-kits.md`, owner, 25 Oct): the directions stand. Virelle's C5 keeps every enemy's Bleed from losing stacks, whoever applied it, and Open the Wound leaves the Bleed in place. Isadora's double volleys, the end-of-turn attack included, are fine if each pass chooses its targets by HP. Kibane's passive also gains 1 Essence per Ritual held at end of turn. Virelle's and Kibane's ultimates hit every enemy; aiming an ultimate like a card (the arrow from its actor, Esc to cancel) can come later. The Snare Closes Stuns, so the intent is lost; an enemy that retries does so in its own cycle. C2 is one stat rule for now. Spirit must compete with Rapture's snowball: check damage growth across turns. How each Domain should feel is now in DESIGN.md.
- Party select (owner, 26 Oct): two panes, as in gacha team screens. Team presets on the left, scrollable and renamable; the chosen preset's four places on the right, empty ones showing +. A place opens a condensed character list; picking a character already in the team swaps the two. Quick select picks all four, ordered by click. Five presets to start; more are bought with Ducats at a low, slowly rising cost, as a Ducat sink. Character art in the roster and on the character page must look right side by side whether the figure is wide or tall.

- Spirit's numbers (owner, 27 Oct, from the M5.2 lab curves): Ritual damage per Essence doubles (Votive Candle 8 + 6 × Essence, Long Vigil 10 + 6 ×, Foxfire Rite 4 + 10 ×, Foxfire Wisp 6 ×), and Vigil and Foxfire each gain 2 Essence per Ritual held at end of turn. Flesh, which trails both, is looked at next.
- Banner art (owner, 27 Oct): Virelle 01, Isadora 02 and Hester 01 are picked; Hester 01's flowers caught in her net fit her. Virelle 03 and Isadora 01 (the better pose) are kept as possible skins. All three Kibane options are rejected: two have bad hands and the third has no wow factor. Her art should be better quality and somewhat less generic shrine-maiden imagery.

- Kibane's art (owner, 27 Oct): 04 is picked, with the white pearl above her claw removed. 06 and 07 are rejected: their style differs and their proportions drift toward chibi.
- Flesh (owner, 27 Oct): close the gap from several angles: much larger Bleed and Poison stacks (8–10 where cards now apply 2), and more Embryo consumption. Strike and Defense can change more by character; for example, Virelle's Strike consumes an Embryo to apply 6 Bleed, Maelia's Strike consumes an Embryo to apply 4 Poison, and Maelia's Defense consumes an Embryo to heal the party for about 2% of max HP. The lab measures this first.

- Flesh, continued (owner, 27 Oct): Maelia's Defense heals 4% of max HP, a weak top-up and not a full heal. Virelle becomes a combo Bleed-stacker, to test: her passive also makes her Strike deal 10% more for each Strike played this turn; her Strike consumes 1 Embryo to apply 6 Bleed and create a copy of itself that costs 0, with Fleeting (it goes to the Graveyard instead of being discarded, and at end of turn). The choice is whether to unload all Embryo or keep some for other spenders.
- Flesh in the game (owner, 27 Oct): a played Fleeting copy goes to the Graveyard too. Any member's Strikes count for Virelle's +10%, though it was first meant as hers only, to get the damage rolling. Copies charge her ultimate. Combo Virelle, Maelia's Strike rider (1 Embryo for 4 Poison), Poison ×4 and Bleed ×3 go in. Maelia's Defense heal does not: trading an Embryo for a small heal, and losing one just by playing a Defense, is a poor trade.
- Card numbers (owner, 27 Oct): a card's damage number updates live as it is buffed, as in Morimens, rather than helper text explaining the bonus. Virelle's Strike shows its current damage, and the 10% per Strike is explained in her passive.
- Enemy tuning (owner, 27 Oct, after a banner-four run with Virelle, Maelia, Isadora and Agathe that cleared the Boss's first bar on turn 3 and her second the next turn, with 173 HP left): normal enemies get about 50% more HP; elites double HP and about 10% more damage; the Boss has two bars of 500 (1000 in all) and about 10% more damage. Keep the 10% per Strike in Virelle's passive: it has to be explained somewhere, and the aim was only to keep card wording certain. Balancing is long-term; he tests these numbers alongside the next milestone.

- No Standard banner (owner, 28 Oct): one character banner. The player picks a Focus from the banner pool and can change it any time. SSRs are 50/50 Focus or a random other pool character, guaranteed Focus after two losses. Pity and the loss count belong to the profile and survive Focus changes. The pool only grows, and starters never enter it. One currency (Purified Blooms). Weapons get their own banner and pity later, on the same currency. The screen warns when the Focus is already at C5.

- Banner screen layout (owner, 29 Oct): show only the Focus, large, instead of a grid of the pool; a Switch button (rotating-arrows icon) at the bottom right opens a scrollable grid of the pool. History is a button that opens past pulls, with the 50/50 (guarantee) status pinned in its header. A Rules button opens the verbose information, rates included. These buttons all sit along the bottom. Purified Blooms move to the top right. No gendered words on the banner screen, in case of male characters later.

- No breathing on the banner's Focus for now (owner, 29 Oct): a CSS scale breath looked jerky, and the horizontal pinch made the sprite look off. Living idle art may come much later from our own skeletal or mesh rig (in the spirit of DragonBones or Live2D), well beyond current scope.

- Kibane's C3 (owner, 29 Oct): Foxfire Rite deals 12 × Essence, for now. Dupe text states the new number only, without "instead of" the old one.

- M5.5 numbers (owner, 29 Oct, placeholders): each level adds 2.5% of base HP, Attack and Defense, rounded, and level 1 is today's stats. The next level costs 100 × the current level in EXP and 20 × it in Ducats. Ascension at 10, 20 and 30 costs 1, 2 and 3 of the Domain's material plus 1,000, 3,000 and 6,000 Ducats, and a character at 10, 20 or 30 takes no EXP until ascended. A win banks per fight won 1 Faint Memory and 50 Ducats, per elite 1 Clear Memory and 150 Ducats, and for the Boss 1 Vivid Memory and 500 Ducats plus one random material; Fruiting doubles all but the material. A defeat or abandon banks the elite share, 3 elites at most. The sixth team preset costs 500 Ducats and each after it 250 more. Once run depth and difficulty exist, Ducats and Memories rewards scale with them by a % multiplier for harder content.
- Ascension reward (owner, 30 Oct): each ascension (at 10, 20 and 30) gives 1 pull. M5.5 signed off; the small per-level growth means Attack and Defense don't rise every level, and balance waits for a later pass.
- Ascension pop-up (owner, 30 Oct): the pull an ascension gives is announced in a pop-up, not only in the page's note. M5.5 signed off with it.

- M5 signed off (owner, 31 Oct): M5.6, the collection playtest, passed; M6 Depth and polish is next.
- M6 direction (owner, 31 Oct; his `docs/notes/m6-direction.md`, folded into `docs/notes/m6-depth.md`):
  - Depth tiers: about 50, each fielding enemies at its own level, with a small level tag. Scaling and the reward multiplier are modelled against party stats and the cost of reaching 40, so a deep player levels a character in a bounded number of runs. A new profile's first run is Depth 1, then 1–10 open; winning 10 opens 11–20, and so on. No power-band wording. Many more enemies, elites and bosses deeper.
  - Trials: one new, heavily thematic boss per Domain with all-new art; five tiers at levels 10, 20, 30, 40 and 50; each pays enough material to ascend a character at that level, Tier 5 enough for two; first clears give 1 Purified Bloom (Tiers 1–4) and 3 (Tier 5); winning a tier opens the next; unlimited attempts.
  - Profile level: earned by play (fights, Trials, first Trial clears, SSR pulls), never Memories; caps at 50 on an exponential curve (5 fast, 10 slower, 15 more work). Profile level 5, 10 and 15 allow the ascensions at 10, 20 and 30. Each level gives 1 Purified Bloom, claimed on a profile page with stats (wins, losses, enemies defeated by kind). Levels 25 and 50 give an SSR selector outside pity. A badge top left of the main menu, no level-up pop-ups.
  - Weapons: stats plus one passive line; signature SSR weapons boost their owner's kit; SR and R are generic, one set per Domain. SR and R pulls become weapons, an R as likely to be today's materials. The weapon banner has the same rates and rules with its own pity.
  - Profile Shop in M6: character dupes for 100 Pollen.
  - Audio: CC0 sound effects first, music later; Options has volume and mute. Art pass: portraits, card art, battle backgrounds, map tiles, title and banner screens.
  - Main menu: Expedition (the player-facing name for New run), Trials, Roster, Banners (character or weapon), Inventory, Options (settings, and profile management: export, import, and Reset behind a ticked box, "RESET" typed and Confirm), Exit; Ducats and Purified Blooms top right as icons with tooltips; a professional layout pass. An inventory tabbed by item tag.
- Scaling, option C (owner, 31 Oct; `docs/notes/m6-scaling.md`, replacing options A and B): stats are the multiplier. Card damage, Shield and the stacks the party applies are ratios of the owner's Attack or Defense, and heals of the party's Max HP, with no flat part; level-1 numbers stay as they are, at today's ×1 scale (no ×10 rebase for now). Stats grow ×5 to ×9 by level 40 by role, about 70% from levels and 10% per ascension. Roles are fixed per character, as proposed: Attacker Virelle, Isadora, Kibane; Support Maelia, Leonora, Hester; Hybrid Agathe, Anthe; no Sentinel yet. Crit rate (5%) and crit damage (+50%) join the party's stats; only the party's `damage` hits crit, never statuses, `loseHp`, heals, Shields or enemies. The pipeline floors once, at the end. Enemy curves are fitted by the lab to turns-to-kill and threat targets, shown to the owner before they're committed. Rapture's potency becomes a stored damage amount filled from Attack.
- Level-1 retune (owner, 31 Oct): every initial stat is a placeholder; retune level 1 to reach the scaling targets. Done as: character Attack and Defense ×3 at level 1 (C2 +3 Attack and +3 Defense), HP unchanged; enemies retuned per enemy against the real encounters at Depth 1; the fitted enemy curve committed to the engine, with damage past 40 at half HP's rate as a placeholder.
- Scaling signed off (owner, 31 Oct): the retuned level 1 and the fitted enemy curve feel right; enemies threaten at once and the party deals enough to answer. The placeholders it left (enemy damage past level 40 at half HP's rate, the 600-HP training dummy, no ×10 rebase, elite and Boss HP short of the level-40 anchors) stand until M6.12 Balance.
- Bestiary direction (owner, 31 Oct; his `docs/notes/bestiary-direction.md`, folded into `docs/notes/bestiary.md`): bands 1 and 5 as drafted; bands 2–4 replaced by the Thicket (hybrids), the Lost Expedition (the crew remade by their leader, the Boss) and the Calyx (the Bloom's own creatures); each band one rung further into the Bloom, with detail and glow rising with depth and no mundane jobs as identity. No enemy damage ever ignores Shield; the Sapper Crew is dropped. A self-withering Burst is allowed under four conditions (announced a turn ahead, Shield blocks it, under the single-hit ceiling, cancelled by killing first; no death explosions). A depth draws from its own band and the one before; Full Bloom is a different second bar; enemies may make you draw 1 fewer; one turn of immunity in a cycle of four for the Cocooned Scout, never more; one band at a time, the owner picking each band's art first.
- Bestiary answers (owner, 31 Oct): band 2's art picked (in `docs/notes/bestiary.md`); the Cocooned Scout gets its own damage-only immunity that lets statuses land and tick, and the Rouse stays as it is; repeated motifs across bands are fine; the one-hand limit is loosened, so hands may show with care over the finger count on monstrous designs, and humanoid enemies are welcome when they carry more flavour than a job or a plain man.
- Stage overlap (owner, 1 Nov): in a three-slot fight an add may overlap the anchor's body when it is smaller than the anchor, drawn by depth as the party is (the anchor stands lower, so in front); target areas, plates and intents still never overlap, and aiming picks whoever is drawn in front.
- Stage overlap, amended (owner, 1 Nov): adds are drawn in front of the anchor, not behind it, since a very large anchor could hide one entirely; smaller enemies are always drawn in front of larger ones, then by depth.

- Band 2 and the stage overlap signed off (owner, 1 Nov); band 3 next, starting with the Cocoon.

- Band 3's art (owner, 1 Nov): Pack Porter 02, Field Surgeon 01, Cartographer 02, Tent-Walker 01, Quartermaster 03, Cocooned Scout 01, Expedition Leader 01, every option kept. The Tent-Walker's flap-mouth stays (it suggests anatomy without being explicit; the band carries content warnings), and the owner keeps an eye on it.

- Suture's target (owner, 1 Nov): a hurt Boss or summoner first, then the ally missing the largest share of its HP (for when the Boss is dead and the adds are left), then the Surgeon herself. The Stage layout for band 3 stands for now.

- Enemy heals (owner, 1 Nov): only hurt allies count for Suture's rule, and every enemy heal uses it: the Lantern Surveyor's Tend, the Leader's Graft (Shield with the heal) and the Gardener's Tend and Graft.

- Band 4's art (owner, 1 Nov): Pollinator 01, Gardener 01, Stilt-Grazer 01, Seed-Bladder 02, Weaver 03, Pollen Queen 03, Crowned Pistil 02. Every option is kept; the owner says this band worked very well.

- Band 5's art (owner, 1 Nov): Blossom Devourer 01, Garden Husk 01, Petal Horror 01, Grafted Stag 01, Seed-Mother 02, Mother Root 01. Every option is kept; Mother Root 02 and 03 are mirrored to face left. The Husk's split and the Mother Root's seam read as seams, not anatomy.

- Band 5's Boss (owner, 1 Nov): the Mother Root isn't epic enough alone for Depth 50, so band 5 has two Bosses to draw from. The second is a regal woman enthroned and grown into her throne, her heart open as the Expedition Leader's is but grander, with vines arcing around her like Isadora's, a little of the embraced Flesh and Rapture look allowed.
- The Open-Hearted Queen (owner, 1 Nov): sprite 01, every option kept; her moveset as proposed, a snowball of Vines that only grow. Her Vines are a counter on her badge, with the intent showing hits × damage.
- Husks stagger (owner, 1 Nov): two Garden Husks that arrive together Burst a turn apart; killing one cancels its Burst.
- Band 5's Bosses (owner, 1 Nov): Depths 41–49 draw from the Crowned Pistil, the Mother Root and the Open-Hearted Queen; Depth 50 is always the Queen.

- Band 5 signed off (owner, 1 Nov). Heart-Buds stay at 60 HP: the starter team clears them the turn they come at level 1, but at Depth 50 (party level 40) they live 2–3 turns and heal her, which was the owner's condition for leaving them; doubled, they would stand about 5 turns there.

- Heart-Bud sprite (owner, 1 Nov): option 01; the others are kept.
- Profile page (owner, 1 Nov): how EXP is earned and other help sit behind a "?" on the page, not on it. SSR Selectors are used from the inventory, marked with a "!" while held, not from a third of the profile page.

- Profile EXP and depth (owner, 1 Nov): deeper runs give more, without trivialising level 50; the model's curve is +4% a depth past 1 (×2.96 at Depth 50) on a run's fights, elites and Boss.

- M6.6 signed off (owner, 1 Nov).
- Trial bosses (owner, 1 Nov): the four kits approved at first glance. Sprites: the Grand Anatomist 03, the Ringmaster 03. The Veiled Hierophant was asked for as a woman who embodies Rapture (03 the fallback); the Kirin Oracle redrawn, since 01–03 had extra legs or an arm, dropping her hooves if the model can't draw them.

- Trial sprites (owner, 4 Nov): the Veiled Hierophant 06, now a woman; the Kirin Oracle 06, on two legs with hooves (the other redraws had hand or finger faults, and 08 a missing leg). Every option is kept.
- Trial tiers and party (owner, 4 Nov): every tier keeps the same moveset, scaled only by level; any party of owned characters may take a Trial.

- M6.7 signed off (owner, 6 Nov). Flesh is good; the Kirin Oracle is edge-of-the-seat and her Rite may be overtuned, left for now; the Ringmaster is dangerous in a good way, left as is. The adds' sprites stand: Raised Limb 01, Paper Talisman 02, Marionette 02.
- The Veiled Hierophant stands in the middle slot, her Limbs rising in front of her and to either side (owner, 6 Nov); she stood at the front, right against the party, with her Limbs behind her.
- The party's HP bar counts its Bleed and Poison in Incoming (owner, 6 Nov), since they land after the enemies act.
- Relics in Trials (owner, 6 Nov): none for now, the empty Relics plaque stays; a later system may let the player take a relic into a Trial.

- Weapon guidelines (owner, 14 Nov): every weapon can be equipped by every character; a signature weapon is made for its character and clearly hers, and an effect that doesn't fit another wielder simply doesn't apply. A weapon has at least a main stat and an effect; copies reinforce it up to a maximum, raising its effect, and are never needed, only investment. Banners get two tickboxes, auto-reinforce copies and auto-salvage copies of maxed weapons, the salvage currency and its use to be decided. The character page gets sub-pages in a left-hand list (attributes, weapon, kit, dupes and so on), with the art kept; the inventory moves to the same left-hand list and gains Weapons, with reinforcing and salvage. The C of dupe levels needs a themed meaning, or another letter.

- Weapons, first draft answered (owner, 14 Nov): no weapon levels, as a trial (Morimens is the precedent), then lab modelling of parties with a variety of weapons; +30% may be overtuned. All eight signatures in the weapon pool; two SR and two R per Domain to start, more later. Corolla and Grafts rejected (a car; merging different weapons): plain terms instead, +1 to +5 kept. Signature effects must name a mechanic, not a single card: best on their character, usable by a future one; "the wielder", never "she". Salvage may pay Pollen if its income can be balanced, otherwise Ducats. Weapon art may be a sub-step now, abstract or symbolic where that serves.
- Weapons, second draft accepted (owner, 15 Nov): Potential (P1–P5) for character duplicates and Reinforce (+1 to +5) for weapons; the eight signature effects as rewritten; salvage pays Pollen (R 1, SR 2, SSR 40) for the lab to check against the Profile Shop. Go ahead with M6.8.
- Weapons in presets (owner, 15 Nov), answering the lab's stacking question: a weapon appears at most once per team preset, so each weapon's effect counts once and different weapons' effects all apply; no "party-wide counts once" rule. Equipping moves to the team preset screen, a weapon sub-slot under each member showing the slot's stats with its weapon; the character page loses its Weapon tab and shows base stats. One weapon may be in any number of presets, once per preset; within a preset, picking a weapon another slot holds moves it after a confirm naming who holds it. A run copies its preset's weapons at the start. To propose before building: one entry per weapon (step and spares, reinforced or salvaged by hand or by the tickboxes), no lock, a member's owned signature filled in when she joins a preset, and the save migration (merge copies, keep the highest step). Rerun the lab with distinct SR sets before tuning Bone Rosary.
- Weapons proposal approved (owner, 15 Nov): one entry per weapon (step and spares), no lock, a member's owned signature filled in when she joins a preset; the migration left to my judgement (no weapons pulled on the existing profile). A preset's weapon belongs to its member, moving with her when places swap and leaving with her. The SR sets out-damaging Flesh's and Rapture's signatures is to watch, not fix: real teams mix archetypes (shielders, later healers and batteries), and later kits and weapons will differ by mechanics, interactions, buffs and QoL rather than raw stats.
- Weapon icons (owner, 15 Nov): Seed-Orb Staff 03, Chalk-Circle Censer 03, Vigil Lamp 03, Sealed Ledger 01, Thorn Rapier 03, Torn Veil 02, Foxfire Gauntlet 01, Snare-Line 02, Surgeon's Scalpel 02, Womb-Glass Lantern 01, Suture Hook 01, Pod Sling 01, Bone Rosary 01, Procession Bell 02, Wax Candle 02, Prayer Rope 01, Talisman Fan 01, Gold-Leaf Lamp 01, Paper Charm 01, Temple Bell 01, Iron Snare 01, Brass Hourglass 02, Whetstone 02, Tin Compass 01. Weapon tiles are one size everywhere (168 × 188, an 80px icon).

- M6.8 signed off (owner, 15 Nov).
- Shop screen (owner, 15 Nov): Pollen shows top right beside Ducats and Purified Blooms. Draft the starters' Potential levels next.
- Starter Potential, first draft (owner, 15 Nov): Agathe's looks far too strong for Rapture, and the extra Tentacles, Embryo and Essence across Agathe, Maelia and Anthe may be excessive; model it in the lab (`npm run lab:potential`, `docs/notes/starter-kits.md`).
- Starter Potential (owner, 15 Nov): the lighter set B for Agathe, Maelia and Anthe; Leonora keeps her draft (`docs/notes/starter-kits.md`). Revisit Isadora's P5. Docs and code say P0–P5 for dupe levels, not C0–C5.
- Isadora's P5 (owner, 15 Nov): Rapt answers every volley a card triggers, not only the first each turn, replacing the second end-of-turn attack (`docs/notes/banner-kits.md`).
- M6.9 signed off (owner, 15 Nov): the Shop, the starters' Potential and Isadora's P5 accepted.
- Inventory (owner, 15 Nov): no All tab, only categories, as gacha inventories have; rarity and Domain filters where a category has enough to sort (Weapons, for now). Bleed and Poison tick previews stay off the enemy plates.
- Accessibility (owner, 16 Nov): out of the plan until reasonable options make sense; nothing is added just to tick a box. No setting turns off idles and animations, which few games offer. M6.10 is audio alone, accepted next.
- Sound picks (owner, 21 Nov): the first set from Kenney's CC0 packs (`docs/notes/audio.md`). Heal is silent for now; ultimate, transcend, enemy and fall are weak fits to revisit. A status applied by a hit shouldn't be heard over the hit, and the enemy's swish shouldn't run into Hurt or Block.
- Sound picks, round 2 (owner, 27 Nov): enemy is a knife draw (not an attack, but better, for now) and fall is a dropped leather sound. Ultimate keeps its bell for now. Transcend stays as it is: the closest option, a rising sweep, sounded sci-fi. Heal stays silent: glass chimes are too sharp and the tones are sci-fi.
- Audio (owner, 27 Nov): sufficient for a first pass; to revisit later. Gaps for then: steps while crossing the map, and music (the map, normal fights, Elite fights, a generic Boss track, and some Bosses' own).
- Options (owner, 27 Nov): tabs, for now Profile (the current profile options) and Sound (volume, and a checkbox to mute each kind of sound: UI presses, cards, combat and so on).
- M6.10 signed off (owner, 27 Nov): audio as a first pass and Options in tabs. M6.11 Art pass is next.
- Battle backgrounds (owner, 27 Nov): each band of depths has a biome. Normal fights and elites draw from a pool of its scenes for variety; Bosses get richer or wholly custom scenes. Band 1 is the cathedral, and all four nave options are its pool. A Bloom-stage tell comes later, as more-bloomed versions of the pool scenes. Actors must never seem to stand on a wall or the wrong plane.

- Battle backgrounds, Bands 2 and 3 (owner, 27 Nov): Band 2's pool is the four greener woods, pale-brown trunks and green leaves with the Bloom mingling in. The all-pink flesh-trunk set is kept for a future biome. Band 3's Expedition camp is arctic: snow, ice, a hostile frozen place.

- Band 3's backgrounds (owner, 27 Nov): all four frozen camps, as generated; their ragged painted vignette is right.

- Band 4's backgrounds (owner, 27 Nov): all four petal chambers. The backgrounds so far chase purple and pink with little contrast. That has uses and more biomes will dilute it, but for now Band 5's brief should allow more contrast.

- Band 5's backgrounds (owner, 27 Nov): the crater where the Bloom took root, for contrast (grey ash, black basalt, bone-white roots, a red heart, an overcast sky); all four options.

- The Hollow Abbess's scene (owner, 27 Nov): all four candlelit sanctuaries, the game picking between them by seed. A Boss may have a pool of its own scenes.

- The Gathered Beast's scene (owner, 27 Nov): all four lairs in the heart of the wood, picked by seed.

- The Expedition Leader's scene (owner, 27 Nov): the frozen ship with his surgeon's tent, made again without the forceps on the ice; all four, picked by seed.

- The Crowned Pistil's scene (owner, 27 Nov): all four dark throne rooms lit from above, picked by seed.

- The Mother Root's scene (owner, 27 Nov): all four root hollows as generated, pink-mauve roots included, picked by seed.

- The Open-Hearted Queen's scene (owner, 27 Nov): all four dusk courts, picked by seed. Every run Boss now has its own scenes.

- The Trial Bosses' scenes (owner, 27 Nov): all four of the Anatomist's, the Hierophant's and the Oracle's; the Ringmaster's 01 and 04 only, since 02 and 03 put Leonora's feet and shadow on the wall plane. Kept as two rather than made again. Every fight now has its own background.

- Background pools (owner, 27 Nov): removed nave 4, the Crowned Pistil's 1 and 4, the Grand Anatomist's 3 and 4, and the Queen's 4, where the back slot stands at the wall's foot.
- Bloom-stage tell (owner, 27 Nov): not more-bloomed backgrounds but subtle particle effects over the stage, such as falling pollen, after the art pass; a Visual tab in Options turns pollen effects off.
- Portraits next (owner, 27 Nov), with a lot of care: colours and details must match each character.

- Card layout (owner, 28 Nov; mockup in `.external/card-mockup/`, a layout reference only): a 15 × 21 em card; down the left the cost gem, the owner medallion (her ultimate ring's face crop), her name plate and the Domain sigil, over the art window's left edge; then a wide art window, a centred title band, a type and target line, and rules on solid parchment. No see-through text over art; no rarity or set code; one owner label. Inserted as M6.11a, before the rest of the art pass; portraits paused.
- A held Ritual's cost (owner, 28 Nov): the gem turns gold with a soft glow at its current cost; the printed cost sits in a round badge at the gem's lower right, in the same serif, with a thin diagonal pink strike.
- Card art (owner, 28 Nov) shows the card's effect, never a playable character; a loose prop motif is allowed. Only portraits must match a character exactly, so they are tight head-and-shoulders crops built for a circle.
- Card frames (owner, 28 Nov): four Domain frames built in the UI from generated ornament pieces (corners, crest, side vines or other ornament fitting the Domain) around fixed text areas, never one generated image of a whole card. Ownerless cards (Symptoms, Curses) carry a Bloom emblem in place of the medallion.
- Strike and Defense art is shared per Domain (owner, 28 Nov): one Strike and one Defense picture for each Domain, eight in all. Every Transcend, Flavour, reward and generated card gets its own art.
- Order of work for cards (owner, 28 Nov): the layout in the game with placeholder art and frames, shown fanned in the hand at 1080p and the smallest supported size for sign-off; then the ornament pieces; then the card art.
- Card hand size (owner, 28 Nov): at 18px a unit a raised card hid the card to its right, so you had to go two right and back. Made smaller, with room made beside the raised card.
- No card types (owner, 28 Nov): no Attack or Skill; the line under the title holds tags (Ritual, Transcend and so on) and the target.
- Card layout signed off (owner, 28 Nov): the smaller hand card with room beside the raised one. Frame ornament next.
- Card category line (owner, 28 Nov): the line under the title always shows a broad category (Attack, Shield, Skill, Transcend, Symptom) with the target, never half empty; the category follows from what the card does. Keywords (Ritual, Exhaust, Retain, Fleeting) move to a gold, centred line at the foot of the rules, so nothing is cut off.
- Transcend cards (owner, 28 Nov) break the silhouette: each Domain's frame adds a raised crest above the top edge, drawn as an overhang outside the card's box, so size, spacing, hover and hit areas are unchanged.
- Card frames picked (owner, 28 Nov): Flesh 01, Rapture 02, Spirit 04, Unbound 04, Bloom 04. A card without a target reads "Party", not "No target".
- Transcend crests (owner, 28 Nov): Flesh 01 and Unbound 02. Rapture 01–04 kept while a second set has the tentacles bolder, coiled around a candle at the centre. Spirit 01–04 kept, but the shrine roof didn't land; other Spirit ideas to compare (spread feathered wings; nine fanned tails tipped with pale gold fire).
- Transcend crests (owner, 28 Nov): Spirit 06 (spread feathered wings round a votive candle). Rapture's single candle wrapped by tentacles read as too suggestive; instead three candles with the tentacles woven between them.
- Transcend crests (owner, 28 Nov): Rapture 09 (tentacles woven between three candles). All four Domains now have their crest.
- Options > Visual (owner, 28 Nov): a Visual tab with "Disable card frames", for a sleek card that keeps its coloured border without the ornament or Transcend crests. Card art: the owner picks the eight Strike and Defense pictures; for every other card the builder picks the option that fits, and the owner flags any that miss.
- Card art (owner, 28 Nov): Strike Unbound 04 and Spirit 03; Flesh Strike redone as a metal-bladed knife with petals blowing round it, Rapture Strike as a sword with tentacles winding round the blade among candles and a chalk circle. Gauntlet Rake redone (it had three fingers). Every other card the builder picked is accepted.
- Strike and Defense art picked (owner, 28 Nov): Strike Flesh 05, Rapture 08; Defense Flesh 04, Rapture 04, Spirit 02, Unbound 03. Every card now has its picture.
- Cards signed off (owner, 28 Nov): layout, frames, crests and art in the hand. M6.11a is done; portraits resume.
- Portrait crop (owner, 28 Nov): the ring and the card medallion show a close crop centred on the head; the weapon need not be in frame and the hood may be cut. The turned options (01–04) are back in favour with that crop, and the battle sprite's own head may serve if it reads.
- Maelia's portrait is 04 (owner, 28 Nov): all were close and 01–04 fill the circle best; 01 has good features, but 04 small gives the most feminine chin.
- Portraits picked (owner, 28 Nov): Agathe 01, Anthe 01, Hester 02, Isadora 04, Leonora 01. Virelle and Kibane showed too much neck: their heads sit lower in the circle, for a pick.
- Portraits picked (owner, 28 Nov): Kibane 04, Virelle 01. All eight characters have their portrait.
- Map tiles (owner, 28 Nov): each hex is a painted slab of ground, with a round gold-rimmed emblem on tiles that hold something; one floor per band of depths, matching the battle backgrounds, with the emblems shared; the party is a painted marker, the same for every party. The Bloom clock's stages on the map come later, with the falling pollen.
- Map art picked (owner, 28 Nov): option 01 for every band's floor, every symbol and the party's lantern, since the options read much the same. Collapsing gets large cracks painted over the whole tile instead of a symbol.
- Collapsing cracks are option 03 (owner, 28 Nov): all four read well.
- The party stands out on the map (owner, 29 Nov): its tile is lit warm with a gold rim, and the lantern throws a soft amber light over the tiles around it that flickers slowly (still when the system asks for reduced motion). The lantern alone read poorly.
- Title screen (owner, 29 Nov): one painted scene behind the main menu, the team's front character kept as her battle sprite, and a painted gold flourish under the typed name.
- Title art picked (owner, 29 Nov): backdrop 02 (the overgrown gate at dusk) and flourish 02.
- Banner screens (owner, 29 Nov): a painted backdrop per Domain behind both banners, chosen by the Focus's Domain; the weapon banner keeps its card and the faded wielder; no art for the results.
- Banner art picked (owner, 29 Nov): Flesh 03 (the infirmary chapel), Rapture 03 (the candlelit sanctum), Spirit 03 (the shrine hall), Unbound 04 (the wardens' lodge).
- Inventory item icons (owner, 29 Nov): every item gets a painted icon; the builder makes and picks them, each logical for its item, with no four-option rounds.
- Falling pollen signed off (owner, 29 Nov): pale motes over Labyrinth fights, none at Dormant and 14, 26, 42, 60 at the later stages, a few in front of the actors; "Disable pollen effects" in Options' Visual tab.
- Bloom stages on the map (owner, 29 Nov: go ahead): DESIGN's marks (shoots, veins, petals, pods) painted over the tiles, spreading unevenly so the latest stage covers a quarter of the board and every tile is marked by Fruiting; the builder picked the art for the owner to swap.
- Bloom stages on the map (owner, 4 Dec): no marks painted over the tiles, as they spoil the map's art; the falling pollen shows each stage on the map instead, as over the fights. Supersedes 29 Nov's marks.
- M6.11 Art pass signed off (owner, 5 Dec), the pollen over the map included; M6.12 Balance is next.
- M6.12 targets (owner, 5 Dec, answering the balance review): balance is judged on turns to win, the worst turn and HP lost after Shield, not on average threat a turn. Turns as before (Average normal 2–3, elite 5–6, Boss 10–12; Strong about 1, 2–3, 4–5); worst turn normal 10–25% of party HP, elite 30–45%, Boss 40–60% and never above 60%; HP lost after Shield 5–10%, 15–25%, 30–50%. Whole runs at a depth equal to party level: the lab's simple player wins 60–80% with an Average build and 90% or more with a Strong one. Trials: Tier 1 8–10 turns at its level, Tiers 2–4 like a run Boss, Tier 5 for Strong builds. Weapons over none: R set +8–15%, SR set +15–25%, signatures on their owners +25–40%, +5 at most 15 points over +0.
- Depths 41–50 (owner, 5 Dec): Strong is P2 with signature weapons at +0. At Depths 45–50 an Average party (level 40) wins about 35%, perhaps a little more, and a Strong one about 60%, leaving room for future kits; the enemy curve past 40, damage included, is fitted to that.
- Normal fights (owner, 5 Dec): every normal fight's worst turn reaches at least 10% of party HP, provided a full run can still be completed.
- The ascension steps (owner, 5 Dec): Depths 10, 20 and 30 and Trial Tiers 1–3 are measured against a party that hasn't yet ascended there; if that is a wall, the enemy steps move to 11, 21 and 31.
- Turns decide (owner, 5 Dec): the raw HP anchors of 31 Oct (elites 10,000–20,000, the Boss about 100,000 at level 40) are dropped, and there is no ×10 number rebase now.
- Signatures against SR sets (owner, 5 Dec): a signature should beat an SR set on its owner's party in damage and survival together; tune only if it loses on both. A signature gives a mechanical edge when used as designed that improves time to kill. One of each weapon per team preset already stops best-in-slot duplicates stacking. The main stat sizes are set from real-fight figures.
- Trial Tier 1 (owner, 5 Dec): a real challenge but not impossible, reasonably winnable at its expected level. The 25 Oct line's "easy" was a typo. The Kirin Oracle's Rite is tuned only if its biggest hit passes 60% of party HP.
- M6.12's scope (owner, 5 Dec): the Bloom clock's scaling is measured inside whole runs and retuned only if they show a problem; the reward economy waits until after M6.13, beyond checking that about one won run still levels a character through a band of ten.
- The lab's simple player stays (owner, 5 Dec): it also stands in for a low-skill player; it may need improving as kits are added.
- The measuring player puts survival first (owner, 5 Dec, after the first measurements): it plays a Shield card while the enemies' shown damage is more than the party's Shield, and the Average build fires ultimates. The run and HP-lost targets apply to it.
- Depths 45–50 are fitted to the Strong build at about 60% (owner, 5 Dec); the Average build at about 5–15% there is accepted for now. Future survival-oriented kits are meant to narrow the gap.
- Strong's turn targets are reported, not gates (owner, 5 Dec): win rate and HP lost decide for Strong.
- Bone Rosary's Tentacle bonus goes from 10% to 7% and Wax Candle's from 5% to 3.5% (owner, 5 Dec), bringing the Starters' and Rapture's SR sets back toward +15–25%. Flesh's signatures stay, since they beat the SR set on HP lost.
- Enemy steps move to 11, 21 and 31 (owner's rule of 5 Dec, applied): a party that hasn't yet made the ascension due at 10, 20 or 30 lost 0–4% of runs at that depth.
- The lab measures every pairing of two Domains, both of each Domain's characters in each team, as well as the starters (owner, 5 Dec): a team of only starters isn't synergistic. The Average build averages the starters and the six pairings; the Strong build the six pairings.
- Each pairing is judged against the run target, with the average as a second check (owner, 5 Dec). A Domain that does well doesn't by itself warrant a heavy nerf. Spirit's intended play is building Essence and holding Rituals for burst.
- Kibane's Foxfire Rite and Foxfire Wisp hit every enemy (owner, 5 Dec). Spirit's Rituals landed late while Boss summons piled up; Kyubi's Judgement stays her one Essence-consuming hit.
- Spirit never gets Essence at combat start from the Domain itself (owner, 5 Dec). Any starting Essence comes from a Spirit character's own passive, so it follows who is fielded, as Agathe's First Hymn Tentacle does; the amounts are the owner's, after the lab measures them.
- Anthe's Vigil and Kibane's Foxfire each give 2 Essence at combat start (owner, 5 Dec, from the lab's 2, 3 and 4): Anthe alone starts at 2, Anthe and Kibane at 4.
- Flesh + Spirit at about 56–60% of Average runs is accepted for now (owner, 5 Dec), to revisit with the survival kits. It kills fastest of all pairings but wears down across a run: its only healing, Maelia's Birthing Bloom, finds little Embryo when two Flesh members spend it.
- M6.12's balance pass is approved (owner, 6 Dec), with more passes as further kits are built: survival kits especially will change which parties are viable, so the targets are measured again then.
- M6 signed off (owner, 6 Dec): M6.13, the playtest of the deeper game, passed, and with it M6.1, M6.2, M6.4 and M6.6, which it covered. What comes next is the owner's choice from Later.
- Survival kits, round 1 (owner, 9 Dec; `docs/notes/survival-kits.md`): four healers, one per Domain, for the banner pool; the healing budget is tried as drafted (heal cards 1–2% of max HP per Mana, passives 0.5–1% a turn, ultimates about 10–15%, a healer recovering a quarter to a third of a fight's HP loss). No Sentinel this round. Yue starts each combat with 2 Essence. Clearing the party's Bleed and Poison comes this round. The Unbound healer's kit is revisited: healing only after a won fight gives nothing in Trials.
- Survival kits approved for building (owner, 9 Dec): all four as drafted, with Marguerite's revised Field Dressing (20% of the HP lost since the last turn at turn start, at most 2% of max HP, plus 2% on a won fight).
- Survival kits' healing values stay as built (owner, 11 Dec), though most teams with a healer now win more than 60–80% of Average runs: a healer takes the place of a damage dealer, so there has to be a reason to bring one. Ottilie and Perpetua stay as they are for now, though under budget against elites. The Average build at Depths 45–50 is one to watch. Signature weapons for the four are to be drafted next.
- The survival kits' signature weapons (owner, 12 Dec; `docs/notes/survival-kits.md`): Ottilie's: each time the wielder heals the party, all enemies gain Bleed equal to 10% of the HP healed. Perpetua's: each Tentacle the party gains heals 1% of max HP. Yue's: the first time each turn the wielder heals the party, all enemies take 5% of the wielder's Attack for each Essence, up to 20. Marguerite's: when the party's HP falls below half, the next turn gains 1 Mana and Shield equal to 50% of the wielder's Defense.
- Marguerite's Field Satchel counts a fall below half from any damage, a card's HP cost on the party's own turn included (owner, 12 Dec): it's a tactical choice the player can plan for.
- Survival kits' art (owner, 12 Dec): every sprite matches the existing HD pixel art; flowers and vines from the style are welcome. Sprites picked: Yue 02, Ottilie 01 (redrawn as a young graft-nurse with a giant needle), Marguerite 08. Ottilie's signature weapon becomes the Sinew Needle. Perpetua's look is still open: no tentacles from her back, no candle crown; keep her long grey hair and face.
- Healers are measured beside their Domain, not in place of one of it (owner, 12 Dec): 3:1 teams, the Domain's two and its healer plus a flex. Once each Domain has a fourth character, the lab measures pure Domain teams too.
- Survival kits' portraits and sprite (owner, 12–13 Dec): Perpetua's sprite is 09, carrying a gold chalice-staff. Portraits: Ottilie 04, Perpetua 02, Yue 04, Marguerite 01. Art must keep continuity with the picked sprite (counts of vials, buttons and buckles; where marks such as Ottilie's neck stitch run), and options are checked for it before they are shown.
- Survival kits' weapons (owner, 13 Dec): Perpetua's signature is Perpetua's Chalice-Staff, in place of the Chrism Flask; same effect. Icons picked: Sinew Needle 04, Chalice-Staff 03, Jade Pestle 05, Field Satchel 04.
- Survival kits' card art (owner, 13 Dec): the builder updates the briefs from the sprites and picks, as for the earlier cards; the owner flags misses. With their art, the four join the game and the character banner pool.
- The survival kits' art and join are approved (owner, 13 Dec), with one change: Ottilie's Sinew Needle bleeds all enemies for 50% of the HP she heals, up from 10% (75% at +5). At 10%, a low-level heal of 3 HP gave no Bleed.
- Flesh battery kit (owner, 17 Dec; `docs/notes/battery-kit.md`): a fourth Flesh character, pure and Untouched by the Bloom (a deity or gifted believer), on Thais from Morimens as the look precedent (inspiration only; the reference images never go to the image generator). Themes: fertility, abundance, twinning; no grafting, blood or plant names. Support stats; Strike and Defense at the survival kits' amounts; Transcend costs 4; two Reward cards to be drafted. Potential reordered to the house order (P1 passive, P3 a Flavour card, P4 ultimate); P3 makes Twinning's copies Retained, P5 makes the generated card Retained.
- Flesh battery rules (owner, 17 Dec): Twinning copies only another character's card (this closes an infinite loop). Copies keep their original owner and are Fleeting, and the generated card is Fleeting. The ultimate picks from the draw pile only. A copy's cost cut comes from the card's current cost. The discard-and-draw card counts itself. Bounty (the passive) skips full gauges, counts her, and breaks ties at random. A consume of 0 never counts, for anyone. A choice with nothing to pick opens empty and offers only Cancel, which undoes the whole play. Cards that aim at a party member use the enemy aiming in a blue that accepts only party members.
- Signatures (owner, 17 Dec): one may carry several effects, and an effect that would break if multiplied (Embryo, hand size) doesn't scale. A signature may be tight to its owner if he approves; usually several characters should benefit. The battery's signature: main stat HP; the wielder's non-Strike cards gain 1 Embryo before their consumes; +1 hand size; each Embryo the wielder consumes charges her 1 at +0, one more per step, 6 at +5.
- Given visual guidance overrides DESIGN's look leans (owner, 17 Dec): the leans and rules are for designing a character from little or no guidance.
- The same goes for the house art style's added flowers and vines (owner, 19 Dec): they are wanted only where a character comes with no other direction. A kit that says she is free of the Bloom gets none, or few. Locked to the baseline, every character drifts toward looking the same despite the anti-sameness rules. The battery's sprite: medium horns, plain with no bands or bells; her body proportions in the second round are right.
- The Flesh battery joins (owner, 19 Dec) as Naftita, the Twice-Given, with the working names kept (her cards, and the drafted rewards Anoint and Laden Table). The card picker and blue ally aiming pass his feel check. Cards aimed at a party member read "Charge target party member's ultimate".

- Open questions settled (owner, 19 Dec): the reward economy as built is accepted; the names stand (Anthe, Hester, Obols, and the working names for pulls, money, currencies and item tiers); gear stays deferred to a later content release.
- Intensity setting (owner, 19 Dec): deferred until content strictly needs it. Despite the overall direction, little in the game would benefit: no blood effects or gore, and no explicit imagery beyond the Tent-Walker's somewhat suggestive look.
- Shiori (owner, 19 Dec): kept as a name for a later character, with no Domain, kit or look yet.
- Content warnings (owner, 19 Dec): the suggested list, recorded in DESIGN.md: body horror and transformation, surgical and medical imagery, pregnancy, birth and fertility imagery, and cults and religious ritual across the game; disease and infection, implied human experimentation, insects, clustered holes, stylised wounds and mildly suggestive character designs in some content. Blood and gore, self-harm and flashing lights stay off until content brings them. Showing the list in README.md, on the GitHub page, is enough.
- Desktop release (owner, 19 Dec): Linux and Windows; a portable Windows build and an AppImage; uploaded to GitHub Releases; unsigned for the first release. The Electron build is packaged as the first release candidate, starting at the main menu, for his full test, persistence included.
- The desktop wrapper is Electron (owner, 19 Dec): the release candidate passed his test on Windows, saves persisting between launches, with no further bugs. Its app icon is needle-02, a gold needle and black thread drawn through the bloom; the other options are kept in `art/raw/app-icon-*/`.
- Licensing (owner, 19 Dec): the repository is CC BY-NC-SA 4.0 (the official legal text, unmodified, in LICENSE) with one additional permission: voluntary donations for a copy or fork aren't commercial use if they unlock nothing and nothing is sold or paywalled. Third-party parts keep their own licences (THIRD_PARTY.md, texts in licenses/), and the desktop builds carry all three. The README calls the project free and source-available, not open source; asks forks to use their own name; and says, as CONTRIBUTING.md does, that pull requests are accepted under the project's licence. No per-file licence headers.
- Raw art (owner, 20 Dec): from now on only picked raw options are committed, with every option's prompt; unpicked options stay on the owner's machine (`.gitignore`, and `pick` force-adds its raw). The images already committed stay, and history isn't rewritten. `art/raw` is export-ignored, so GitHub's source archives leave it out.
- Bloom-stage enemy overlays dropped (owner, 20 Dec): falling pollen replaced them as the stage tell in fights; enemy art stays the same at every stage. DESIGN's overlay section now says so.
- Quartet kits approved (owner, 20 Dec; `docs/notes/quartet-kits.md`): Faustina, the Candle-Keeper (Rapture, Support; spends Tentacles for Shield and ultimate charge, P5 draws a card), Lian, the Stele-Bearer (Spirit, the first Sentinel, 65 / 6 / 18, Defense-scaling Rituals) and Beatrix, the Last Word (Unbound, Attacker; Weak and Vulnerable payoffs, P5 Bleed and Poison). Names are working names and numbers placeholders for the lab. Art direction: conventionally attractive women in their 20s to mid 30s (27, 28, 27). Built straight to implementation with four sprite options each; they join after his picks and feel check.
- Quartet kits, first picks and lab (owner, 20 Dec): Lian's battle sprite is option 01 and Beatrix's option 02. Faustina is redrawn without the candle crown or wax in her hair, and with a regular door (most of the first doors came out misshapen); the first four options weren't kept. Pure Unbound never beating a Boss is acceptable: Unbound's characters are meant mostly to complement other teams. Last Word's target can also be chosen by clicking an enemy or its nameplate.
- Quartet kits (owner, 20 Dec, later): Faustina's battle sprite is option 06 of the redraw; Last Word's aiming (panel list, arrows, clicks) is accepted on feel. Portraits next for all three.
- Quartet kits (owner, 20 Dec, later): portraits Faustina 01, Lian 04, Beatrix 04. He let the builder choose the weapon icons, with continuity weighing most, and assign card art: Sealed Door 02 (a flat symmetrical door, four riveted bands, the knocker on the middle band, like her sprite's), Foundation Stele 01 (the closest to her sprite's slab), Last Word 01 (the broadest square-tipped blade, like her sprite's).
- Quartet kits (builder, at the owner's say, 20 Dec): card art Candlemas 01, Sealed Procession 01, Seven Wicks 02, Tallow Light 02, The Door Is Barred 01; Chisel Mark 01, Falling Slab 01, Stele Fall 01, Stone Chant 02, The Gate Stands 02; Closing Argument 02, Indictment 01, Keen Retort 01, Reckoning 02, The Verdict Is In 03 (01 and 02 drew a tapered point, unlike her square-tipped sword).
- Quartet kits (owner, 20 Dec, later): Indictment 01 rejected (the sword's grip bent away from its blade) and Reckoning 02 rejected (the blade read as an ingot). Redrawn with the sword whole and in view and her Last Word icon as the likeness: Indictment 05, Reckoning 05. Stele Fall's text showed its formula with no number; Lian's damage texts now show numbers.
- Quartet kits (owner, 20 Dec, later): feel check passed; Faustina, Lian and Beatrix join the game with their working names, in the character banner pool, their signatures in the weapon pool. Every Domain has four.
- Focus menu (owner, 20 Dec): Domain filters on the banners' Focus menu, and a way to inspect a character's kit and cards from it before pulling. The builder's design: an Inspect button on each tile, or a right-click, opens her page read-only (Attributes, Kit, Potential) with Make Focus; on the weapon banner, the wielder's page with the signature weapon first. Not owned, she is shown at level 1 and P0.
- Focus menu (owner, 20 Dec, later): feel check passed; the filters and Inspect are accepted.
- Upcoming kits (owner, 20 Dec): Sabina, the Offering Saint (Rapture Hybrid; `docs/notes/sabina-kit.md`) and Aranea, the Last Thread (Spirit Hybrid; `docs/notes/aranea-kit.md`), both owner-approved and both needing new engine mechanics, go on the task list; Sabina first, with her sprite options.
- Sabina's Hymn of Debt (owner, 20 Dec): it keeps its approved cost of 0, outside the Flavour band of 2–5, as a recorded exception (`COST_EXCEPTIONS` in `src/content/validate.ts`); the band stays for every other card.
- Sabina's sprite (owner, 20 Dec): option 19. Hood down with the thorned circlet; tentacles with flower-bell tips rising from the chalk circle, two wrapping her calves, none from the reliquary; anatomy checked before he sees options, failures rejected (two right feet came up repeatedly, so her feet are drawn side-on).
- Sabina's portrait (owner, 20 Dec): option 04.
- Sabina's triggers (owner, 20 Dec): Offering Rite counts any damage the party deals to its bearer (cards, passives, weapons, volleys) but never status ticks; Votive Debt counts only Sabina's own direct card and ultimate hits, not volleys. Her weapon icon and card art are the builder's to choose, as for the quartet.
- Sabina's art chosen by the builder (20 Dec, at the owner's say): Votive Heart icon 02; card art Rite of Offering 01, Hymn of Debt 01, The Heart's Vow 02, Penitent Scourge 02, Sin Eater 01.
- Sabina joins the game (owner, 20 Dec): feel check passed; she is on the character banner and her Votive Heart on the weapon banner.
- Sabina's card art and icon kept as chosen (owner, 21 Dec), though they depart from the subjects in his kit note.
- Aranea's battle sprite is option 16 (owner, 22 Dec): eight spider limbs rather than the kit note's four (his trial, 21 Dec), a larger bust, 09's high bun and fringe on 12's figure. The feet rule is stance-based: the nearer foot shows its outer edge, never a fixed left/right (21 Dec).
- Aranea's portrait (owner, 22 Dec): option 02. The sequence-aware lab player is enough for now (no stronger planner); her Spindle icon and card art are the builder's to choose, as for Sabina.
- Aranea's art chosen by the builder (22 Dec, at the owner's say): Spindle icon 03, its brief rewritten from sprite 16 (a domed gold cap with a zigzag band over a cone of cream thread, not the note's spider whorl); card art Weave the Verdict 01, Bind the Loom 02, Guiding Strand 02, The Loom Is Set 02 (eight limbs, as the sprite, rather than the note's four), Measure the Thread 01, Cut the Thread 03. The Loom Closes is her ultimate and gets no card art.
- Threads and Pursuit previews (owner, 22 Dec): Threads as a badge and counter under the party's HP bar, and a crosshair badge with a tooltip on the Pursuit target's plate. Built so the crosshair follows the readied play to where its Pursuits will land, with amounts, and ☠ for an execution; details in DESIGN, "Readability hooks". His feel check is still to come.
- Aranea joins the game (owner, 22 Dec): feel check passed, the Threads badge and Pursuit crosshair included; she is on the character banner and her Spindle on the weapon banner. With nothing left staged, the staging setup (`content/upcoming/`, `VITE_UPCOMING`, `upcomingRegistry`, the lab's `upcoming` option) is removed, as after the quartet; the next staged kit can restore it from commit 4ffd21e.
- Release 0.2.0 (owner, 23 Dec): his test on Windows passed, his 0.1.0 save intact after the upgrade, and he published it on GitHub.
- Combat log (owner, 24 Dec): accepted as built on the `Deepseek` branch — a collapsed **Log** toggle in combat, the panel with All, Cards, Damage, Statuses & resources and Enemies filters, readable engine-event lines, and Escape closing only while open. Resumed fights begin the log with the next command because event history is not saved.
- Deepseek branch (owner, 24 Dec): work continues on the `Deepseek` branch; commits and pushes go there, and `main` stays at release 0.2.0 until the owner merges. The branch plan is at the top of `PLAN.md`.
- Run variety (owner, 24 Dec): approved the one-page note (`docs/notes/run-variety.md`): Curses, Camp services, Shop card removal and the relic and Event wave. The four run-scoped Curses (Hollow Ache, Trembling Hand, Blood Bloom, Sapping Knot) are approved. Ownerless cards keep the front member as instance owner, lunging actor and trigger source; the current log wording and front-member lunge stay.
- Curse scope (owner, 24 Dec): Curses are run-scoped or combat-scoped. Events (for now) and, later, very specific enemies may give run-scoped Curses; enemies may add combat-scoped Curses to the party's hand, lasting the fight. Gnawing Doubt is the first combat-scoped example: cost 1, plays for nothing, harms on discard unplayed. Events are the only acquisition for now, with both scopes implemented.
- Camps and Shops (owner, 24 Dec): Camps offer Rest (30% max HP), Purge (remove one Curse) and Vigil (every member gains 25 ultimate charge); Symptoms stay untreatable. Shops sell a once-per-Shop card removal for 45 Obols, no clock tick and no selling: any `Expedition.deck` entry except Symptoms; starter cards are not in that deck and stay unremovable in this pass. The approved eight relics and four Events join the pools; numbers stay placeholders for the lab.
- Curse card art (owner, 24 Dec): Hollow Ache 01, Trembling Hand 02, Blood Bloom 01, Sapping Knot 01 and Gnawing Doubt 02.
- Run variety (owner, 24 Dec, later): feel check passed on the run variety expansion and the simplified Camp panel.
- Art tooling and CI (owner, 24 Dec, later): accepted as built (`91f395f`): Codex lookup through `CODEX_BIN`, `PATH` or the Windows default install, the `prompt` and `import` commands, and the Check workflow (check and build on pushes and PRs).
- Learn to play (owner, 24 Dec): not needed; no dedicated tutorial, since the game's flow reads simply.
- Audio (owner, 24 Dec): round 2 is skipped again for now. Footsteps (steps while crossing the map) are dropped; an OST is a real need once the owner finds a source.
- DESIGN drift (owner, 24 Dec): the next task, the Profile Shop's DESIGN included. Bestiary (owner, 24 Dec): not needed; no Bestiary or Archive.
- Profile Shop wares (owner, 24 Dec): additional tabs where Ducats can be spent on EXP (Memories) and Domain ascension materials, beside character dupes for Pollen.
- Enemy inspect window (owner, 24 Dec, later): clicking an enemy in combat opens a small window with its description and list of moves.
- DESIGN drift (owner, 24 Dec, later): the DESIGN.md audit's changes agreed: skill levels are deferred as future work (removed from the Systems table, listed under Later); a self-sacrifice content warning is added to DESIGN and README (cards and choices that cost HP); Spirit's out-damage balance claim in the feel notes is dropped. Other audit corrections follow the built game.
- Enemy inspection (owner, 24 Dec): built 24 Dec (`8f34a67`): clicking an enemy's plate or sprite in combat opens a small window with its description and live moveset; a Boss lists each HP bar, phase names and its Rouse. Close, Escape or a click outside dismisses it; the hand waits while it is open. Every enemy definition carries a description.
- Enemy inspection (owner, 24 Dec, later): approved as built; the 61 enemy descriptions are kept as written.
- Merge and release (owner, 24 Dec): the next session merges the `Deepseek` branch into `main` and creates the next release with an updated `CHANGELOG.md`.
- Merge (owner, 24 Dec): the `Deepseek` branch is merged into `main` (fast-forward to `26f1bf7`, pushed). The release packages are built on the owner's Linux machine, which he syncs and runs `npm run package` on; the Windows `.exe` is tested on this machine.
- Release 0.3.0 (owner, 24 Dec): prepared at version 0.3.0 with its `CHANGELOG.md` entry and tagged `v0.3.0` on `main`; the packages are built on the owner's Linux machine, tested on Windows and published by the owner.
- Docs (owner, 24 Dec): `HANDOVER.md` is folded into `HANDOFF.md` as its Background section (the 18 Oct history, the lessons of the earlier attempts and the `reference/` bundle) and removed; the planning-session decisions live in `docs/DESIGN.md`, later changes in `DECISIONS.md`.
- Profile Shop wares (owner, 24 Dec, later): the EXP and Materials tabs passed his play check.
- Card formula view and Potential audit (owner, 24 Dec, later; built 26 Dec): selecting a card in the Roster or banner Inspect Kit shows its face and base formula; Potential descriptions were clarified to name their units and values; the Roster/Inspect percent wording and Options > Visual label spacing were fixed. Included in release 0.3.0.
- Release 0.3.0 (owner, 26 Dec): his test on Windows passed, and he published it on GitHub (tag `v0.3.0` on `bc306a7`; both packages rebuilt after the pre-release fixes).

## Open
- None. New questions are added here as they come up.
