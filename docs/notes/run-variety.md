# Run variety expansion (approved 24 Dec)

Status: **approved by the owner, 24 Dec; implemented and awaiting the owner's feel check.** Based
on `Deepseek` at `0bb1948`. Scope: Curses (run-scoped and combat-scoped), Camp services, Shop card
removal, and a relic and Event wave. Names are working names and numbers are placeholders for the
lab. The owner's answers are recorded at the bottom.

## 1. Ownerless cards: checked in the current engine and rules

Today's party cards (Symptoms) are ownerless only in their **definition**:

- `CardDef.owner` is absent and `CardDef.domain` is absent; validation gives them no personal slot,
  no reward and no generated flag (`src/content/validate.ts`).
- A run stores them as `RunCard { card }` with no owner (`Expedition.deck`). At combat start,
  `startCombat` maps a missing owner to **slot 0, the front member**:
  `deck.push({ uid, card, owner: 'm0' })`. Every `CardInstance` in combat therefore has an owner.
- `playContext` uses `source = owner = card.owner` (`m0`). The play is the front member's for stats
  (Sweet Rot is 350% of her Attack), modifiers, self-targeted statuses, `discarded` effects and
  trigger filters. `cardPlayed` and `cardExhausted` emit `source` and `owner` as `m0`.
- **Animation:** `Battlefield.play` lunges `actor(event.source)` for `cardPlayed`, so the front
  member's sprite lunges for a Symptom. `targets(PARTY)` also resolves to `m0`. This already works
  and is documented in DESIGN ("when a card is played, its owner's sprite jumps forward").
- **Triggers that see the play** (all `on: 'cardPlayed'` in content, checked): Cracked Reliquary and
  Aranea's signature filter by personal `slot`, which ownerless cards lack, so they ignore them.
  Naftita's Horn of Plenty filters `source: 'self', notSlots: ['strike']`, so an ownerless card
  played by front Naftita gains 1 Embryo. Aranea's Loom Is Set / Loom Closed filter
  `source: 'other'`, so if Aranea is not in front, an ownerless card played by `m0` counts as
  another member's card play (once per turn for Loom Is Set). Lian's and Kibane's card-play
  triggers require the `ritual` keyword; ordinary Symptoms and the proposed Curses have none.
- **Display:** `CardView` already renders any ownerless definition with the Bloom emblem, "Party"
  plate and Bloom frame. But `cardCategory` (`src/engine/text.ts`) returns `'symptom'` for every
  ownerless card, and the map deck list hardcodes "Symptom" for every `RunCard` without an owner.
- **Saves:** the run save's deck is `z.looseObject({ card: z.string() })`, so ownerless cards already
  save and resume. Combat saves hold the resolved `m0` instance.

### Consequence for Curses and the recommendation

Reuse the party-card path exactly (as Symptoms do): a Curse has no owner in its definition and in
the run deck, and at combat start the **front member** is its instance owner and actor. That needs
no engine ownership change, keeps resumed saves working, and makes Curses behave like Symptoms.

To keep that fair and unambiguous:

- No Curse uses `stat()` or `partyStat()` formulas, or `charge`; they use HP shares and flat status
  counts, so party order and the front member's stats do not change their cost.
- No Curse has `ritual` or `retain` unless wanted; those keywords would fetch the Spirit cleanup
  discount and Lian's/Kibane's triggers.
- The Horn of Plenty and Aranea's "other member" edge remain. If Curses must never count as a
  member's card play, that is a separate engine rule: flag ownerless plays on `cardPlayed` and make
  `source: 'other'`/`'party'`/`'self'` filters skip flagged events (or let them count only as
  Symptoms count today). That is **not** recommended for the first pass.
- Presentation stays as built: the combat log keeps the front member's name ("Aranea plays
  <Card>.") for ownerless cards, matching the accepted Symptoms log; the sprite lunge is the front
  member's.

### Needed for a distinct Curse category

Add `curse: 'run' | 'combat'` to `CardDef` and its Zod schema: **run-scoped** Curses live in
`Expedition.deck`, and **combat-scoped** Curses are made during a fight and vanish when it ends.
`cardCategory` returns `'curse'` when set (before the current ownerless `'symptom'` check);
`CardView` gets a `Curse` category label. Validation requires a Curse to have no owner, no domain,
no personal slot and no reward flag; a run-scoped Curse is not generated, while a combat-scoped
Curse is generated in combat. A Curse may have an empty `effects` list (playing it does nothing);
non-Curse cards still need at least one effect. Content lives in `src/content/curses/`; add the
folder to `CONTENT_FOLDERS` and the registry glob, so the lab sees it too (the lab walks
`CONTENT_FOLDERS`). No save or content-version bump is needed for adding new card IDs; old saves
never name them.

## 2. Curses (proposal: four cards)

All are ownerless "Party" cards with the Bloom frame. Purely harmful: no positive effect. The
`if discarded from your hand unplayed` part uses the existing `discarded` hook (as Sabina's Hymn of
Debt does), so each Curse is a decision, not a dead card: pay Mana to clear it for this fight, or
leave it and take the larger penalty at cleanup.

| Card | Cost | Played | If discarded from hand unplayed |
| --- | --- | --- | --- |
| **Hollow Ache** | 1 | Lose 3% of the party's current HP. | Lose 6% of the party's current HP instead. |
| **Trembling Hand** | 1 | The party gains 1 Weak. | The party gains 2 Weak instead. |
| **Blood Bloom** | 1 | The party gains Bleed equal to 1% of its max HP. | The party gains Bleed equal to 2% of its max HP instead. |
| **Sapping Knot** | 0 | Take 2 Mana debt. | Take 3 Mana debt instead. |

All four are **run-scoped** Curses, non-Exhaust and non-Retain: they recur after reshuffles until
removed. They stay in the run deck for the run. Text uses the live HP/status slots like Symptoms
(ownerless card text generalized to any ownerless card). Card face category: Curse.

**Combat-scoped Curses (owner, 24 Dec).** Enemies may add a combat-scoped Curse to the party's hand;
it lasts only that fight and is never in `Expedition.deck`. The example (one card now):
**Gnawing Doubt**, `curse: 'combat'`, generated, cost 1, target none, no effects when played; if
discarded from the hand unplayed, the party loses 4% of its current HP. It is created by a new
engine operation `inflictCurse(card)` (usable from an enemy intent): the curse goes into the party's
hand (discard pile if the hand is full), owned by the front member for play text, triggers and the
front-member lunge, and logs as `cardCreated` with `via: 'curse'`. `inflictCurse` accepts only a
combat-scoped Curse, previews on the enemy intent ("adds Gnawing Doubt"), and no live enemy uses it
yet; it exists for future specific enemies. Run-scoped Curses from very specific enemies are future
work; for now only Events grant them.

**How run-scoped Curses are acquired (for now, Events only):** an Event outcome `{ do: 'curse' }`,
parallel to `symptom`. `LabyrinthDef` gains a `curses` pool (the four run-scoped cards above); on
first entry an Event offering a Curse rolls one from the seed, shows its name and live text, and
taking it pushes `{ card }` onto `Expedition.deck` with no owner. `Tile` gains an optional `curse`
field (kept separate from the Symptom `card` field); `missingContent` checks it. Only run-scoped
Curses may be rolled for Events. Two of the new Events offer a Curse (below), so they are opt-in,
never forced.

## 3. Camp services (proposal)

Every Camp is one use; any service ticks the Bloom clock and turns the tile into path; leaving
keeps the Camp for later. The existing Rest is unchanged.

| Service | Effect | Notes |
| --- | --- | --- |
| **Rest** | Heal 30% of max HP (existing). | Disabled at full HP. |
| **Purge** (working name) | Remove one Curse from the run deck. | Disabled with no Curse. Opens a short list if several. |
| **Vigil** (working name) | Every party member gains 25 ultimate charge. | Disabled when every gauge is full. |

`ExpeditionDef.camp` becomes e.g. `{ restPercent: 30, vigilCharge: 25 }` (or keeps `percent` and adds
`vigilCharge`); `rest`, `cannotRest` stay, with `purge`, `cannotPurge`, `vigil`, `cannotVigil` beside
them. All use the existing one-use/tick/finish path.

**Symptom rule (owner, 24 Dec):** Symptoms stay untreatable, keeping the 19 Oct ruling; DESIGN's
"treating a Symptom" wording is dropped. Purge removes only Curses.

## 4. Shop card removal (proposal)

Add a once-per-Shop paid service beside Mend, **Remove a card**: **45 Obols**, no clock tick (Shops
never tick), no Obols paid back (DESIGN: no selling). Stock keeps its used state all run;
`ShopStock` gains an optional remove service entry, and old saves without it default to unused.

**What may be removed (owner, 24 Dec):** any entry in `Expedition.deck` except Symptoms — reward
cards, Domain-generic cards, and run-scoped Curses. Starter cards cannot be removed in this pass:
a character's five personal cards are not in `Expedition.deck`; they are rebuilt from character
definitions at every `startCombat`, so removing a starter would need a separate persistent
exclusion list and combat-deck filter. Symptoms stay untreatable per 19 Oct. Combat-scoped Curses
are never in `Expedition.deck`, so no removal service touches them.

UI: a Remove row under Mend; clicking opens a chooser listing eligible `exp.deck` entries with
card name, owner or "Party", Symptom/Curse label, and live text (grouped by card and owner, one
copy removed at a time); Cancel changes nothing. Removing updates the Run deck panel. The existing
RunDeck row grouping (`card|owner`) can be reused, with labels taken from the card definition
rather than `owner ? name : 'Symptom'`.

## 5. Relic wave (proposal: eight new relics, all numbers placeholders)

Current pool is seven (2 Common, 2 Uncommon, 2 Rare, 1 Cursed). New pool of fifteen:

| Tier | Relic | Effect (working numbers) | Trigger shape |
| --- | --- | --- | --- |
| Common | **Tallow Candle** | At combat start, charge every party member's ultimate by 10. | `combatStart`, `chargeUltimate(10, 'party')` |
| Common | **Wandering Thread** | At turn start, charge the lowest ultimate in the party by 5. | `turnStart`, `chargeUltimate(5, 'lowest')` (uses the seeded targeting stream) |
| Uncommon | **Knotted Cord** | Each turn, the first card you play costs 1 less. | `turnStart`, `changeCost(-1, 'next')` |
| Uncommon | **Ashen Pin** | The first Exhaust card you play each turn gives 1 Mana. | `cardPlayed` with `filter: { keyword: 'exhaust' }`, `once: 'turn'`, `gainMana(1)` |
| Rare | **Thorned Crown** | The first card you play each combat resolves twice. | `combatStart`, `repeatNext()` (paid once per fight) |
| Rare | **Beaded Abacus** | Whenever a resource is consumed, charge every party member's ultimate by 3 per point consumed. | `resourceConsumed`, `chargeUltimate(mul(3, eventAmount()), 'party')` |
| Cursed | **Red Thread** | The first two cards you play each turn cost 1 less. At turn start, the party loses 1% of its max HP. | `turnStart`: `changeCost(-1, 'next')` + `loseHp(percentOf(1, 'maxHp'), { target: 'party' })`; `cardPlayed` `once: 'turn'`: `changeCost(-1, 'next')` |
| Cursed | **Overfilled Vial** | At turn start, draw 1 more card. At the end of each turn, take 1 Mana debt. | `handDrawn`: `draw(1)`; `turnEnd`: `manaDebt(1)` |

Every shape uses existing operations, formulas and validation rules (no flat damage/Shield; no new
engine ops beyond `inflictCurse` described above). Relic triggers hold a relic as their source, so
they cannot use `heal`, `gainShield` or a self-targeted status; the original ideas that did have
been replaced with relic-source-safe effects (Red Thread is the stronger, Cursed parallel of
Knotted Cord). The owner approved this wave (24 Dec); numbers stay placeholders for the lab, which
will decide the Cursed relics' penalties and whether Thorned Crown is too strong.

## 6. Event wave (proposal: four new Events, numbers placeholders)

Pool grows from four to eight. All choices tick the clock as today, and every choice is available
unless its outcome cannot be paid (existing `cannotChoose` rules).

| Event | Scene (draft) | Choices |
| --- | --- | --- |
| **The Gilded Wound** | A seam of gold runs through the root, wet and warm. It pulses when you come near. | **Break off a piece:** a random Rare relic and take a Curse. **Scrape the dust:** gain 45 Obols. |
| **The Kind Nurse** | A woman in a stained apron offers a cup of dark tea. Her other hand rests on a small locked box. | **Drink:** heal 30% of max HP and take a Curse. **Take the box:** pay 35 Obols for a random Uncommon relic. **Decline:** nothing. |
| **The Hound's Collar** | A hound lies asleep beside its kill, a brass charm hanging from its collar. | **Take the charm:** every party member gains 15 ultimate charge. **Take the collar:** gain a random Common relic and the party loses 8% of its current HP. **Leave it:** nothing. |
| **The Empty Shrine** | A wayside shrine sits empty, its offering bowl still full. | **Take the offerings:** gain 30 Obols. **Leave a coin:** pay 15 Obols and heal 20% of max HP. **Pass by:** nothing. |

Two Events offer Curses (Gilded Wound and Kind Nurse). With four run-scoped Curses rolled from the
seed, a board that draws one of these Events shows the actual Curse before the player chooses. All
four new Events use existing outcome kinds or the new `curse` outcome; no other new Event mechanic
is needed. The owner approved this wave (24 Dec); numbers stay placeholders for the lab.

## 7. Implementation shape (not started; for agreement)

- `src/engine`: `CardDef.curse: 'run' | 'combat'`; `CardCategory` adds `'curse'`; `EventOutcome`
  adds `{ do: 'curse' }`; new `inflictCurse(card)` operation (library export, validation, preview,
  combat log/`cardCreated` via `curse`) and HUD intent line; Curses may have empty `effects`. No
  change to how an ownerless `CardInstance` is assigned to `m0`, or to `cardPlayed` events.
- `src/content`: `curses/` with the four run-scoped cards and Gnawing Doubt; `curses` pool in
  `LabyrinthDef`; new relics in `relics/`; new Events in `events/`; `camp`/`shop` defaults on
  `M3_EXPEDITION`; validation and registry folder.
- `src/game`: `ExpeditionDef.camp` / `.shop.remove`; `ShopStock` removal usage; `purge`, `vigil`,
  `removeCard` helpers and their `cannot…` checks; Event `curse` rolling and outcome; `missingContent`
  for `tile.curse`; generalized ownerless card text.
- `src/app`: Camp panel services; Shop Remove row and card chooser; RunDeck labels and live text;
  Event `curse` description/face and outcome panel line; combat log line for `cardCreated` via
  `curse` (front member's name unchanged for `cardPlayed`); HUD intent for `inflictCurse`.
- Docs updated with the same change: DESIGN category/Camp/Shop wording, m3-labyrinth if Camp/Shop
  decisions change, ARCHITECTURE ownerless/Curse/op notes; `PLAN.md` current task and
  `DECISIONS.md` entries for the owner's answers.

## 8. Verification and reporting (when implemented)

- Rule tests: ownerless Curse validation and category; each Curse played and discarded (HP shares,
  Weak, Bleed, Mana debt); combat setup uses `m0`; ownerless card category; Event curse roll and
  deck commit; Camp Rest/Purge/Vigil availability and clock tick; Shop removal price/once-per-shop/
  eligibility/old-save default; relic trigger tests; Event outcome tests.
- Content validation; `npm run check`, `npm run build`, `npm run e2e`.
- Lab report from `npm run lab:run` (new Curses, Camp services and removal choices included in the
  scripted player) and updated golden replay (`src/app/golden/labyrinth.txt`) because the larger
  Event/relic pools and new services change run paths.
- Curse card art: owner picks are Hollow Ache 01, Trembling Hand 02, Blood Bloom 01, Sapping Knot 01
  and Gnawing Doubt 02; briefs and picked options are in `art/`, the stored WebPs in
  `src/assets/cards/`.

## 9. Owner decisions (24 Dec)

1. **Curse actor semantics:** keep the front member as instance owner, lunging actor and trigger
   source for all ownerless cards. The existing log wording and front-member lunge stay as built.
2. **Curses:** the four run-scoped cards and their effects are approved. Implement **run-scoped vs
   combat-scoped** Curses: Events (and, later, very specific enemies) may give run-scoped Curses;
   enemies may add combat-scoped Curses to the party's hand, with Gnawing Doubt (cost 1, plays for
   nothing, harms on discard) as the first example. Events are the only acquisition for now.
3. **Camps:** Rest + Purge + Vigil. Symptoms stay untreatable.
4. **Shop removal:** 45 Obols, once per Shop, any `Expedition.deck` entry except Symptoms; starter
   cards stay out in this pass.
5. **Curse acquisition:** Events for now, with both scopes implemented.
6. **Relic and Event wave:** the eight relics and four Events are approved; numbers remain
   placeholders for the lab.
