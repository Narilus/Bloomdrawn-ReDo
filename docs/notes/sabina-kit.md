# Sabina, the Offering Saint: Rapture Sacrifice kit

Status: **kit concept approved by the owner, 20 Dec; ready for implementation in the live project.** Names marked (w) are working names; numbers are placeholders for the lab. This kit borrows its Sacrifice engine from Murphy: Fauxborn in Morimens and adapts it to Bloomdrawn. Unlike the quartet kits, it needs new statuses and a few generic engine mechanics, listed under "What the engine needs"; nothing in the engine branches on Sabina's ID.

## At a glance

| | |
|---|---|
| **Character** | Sabina, the Offering Saint (w) |
| **Rarity / Domain / Role** | SSR / Rapture / Hybrid |
| **Age** | 23 |
| **Base stats** | 50 HP / 12 Attack / 12 Defense |
| **Strike / Defense** | 1 Mana: deal 2.5 × Attack damage / gain 2.25 × Defense Shield; each charges her ultimate by 10 |
| **Core mechanics** | Sacrifice, Offering Rite, Self-Sacrifice owed |
| **Signature** | Sabina's Votive Heart (w); SSR, main stat Attack (30, placeholder) |

Sabina is the cult's cherished idol: a soft-spoken saint who does not bleed for her god so much as present the bill. Her Offering Rite turns every blow the party lands into sacrificial debt, and at the end of the turn the debt comes due. Her own hymns speed the party up at a price paid, delayed, out of the party's flesh.

## Research: Murphy: Fauxborn in Morimens

Researched 20 Dec 2026 from [Kaiden.gg's Murphy: Fauxborn page](https://www.kaiden.gg/morimens/characters/murphy-fauxborn/) and [Uteri Somnia page](https://www.kaiden.gg/morimens/wheels/uteri-somnia/), [gacha.gg's Morimens mechanics keyword list](https://www.gacha.gg/morimens/mechanics), and [morimens.org's V2.7 guide](https://morimens.org/awakeners/murphy-fauxborn/). Community values differ by skill level and source; the design below adapts the mechanics rather than any one number.

- **Sacrifice** is an undispellable stacking mark. At turn end the target takes pure damage equal to its stacks, then loses half the stacks (in Morimens it persists between battles).
- **Birth Ritual** is her temporary converter. Each stack makes the enemy take Sacrifice stacks equal to 1% of the Active or Tentacle damage it takes, up to 75 stacks, removed at turn end.
- **Damage into Sacrifice.** Her Rouse, *Tidal Sacrament*, makes 70% of the damage Murphy deals count as Sacrifice stacks; the Astral Reign-only *Soulforge Aptitude* talent adds 50% of damage dealt. Her Exalt, *Princess of Delusions*, inflicts 20 Birth Ritual on all enemies, hits the highest-HP enemy five times with a large Tentacle damage bonus, gives a Defense-based Shield, and makes her suffer Self-Sacrifice equal to 10% of max HP next turn.
- **Abyss Hymns** is her 0-cost engine: gain 2 Arithmetica and draw 2 cards, suffer Self-Sacrifice equal to 5% of max HP next turn; its Aftershock removes that much Self-Sacrifice if the card is discarded. Her third Enlighten lets Strike and Defense draw it once a turn.
- **Uteri Somnia**, her signature, boosts Exalt damage and Shield, adds more Birth Ritual through her stance charges, and its Traphase card puts 4 Sacrifice on the enemy with the least Sacrifice at turn end, three times.
- **The read:** she is a burst-window carry, not a steady damage dealer. Apply the converter first, dump multi-hit and Tentacle damage into it, let Sacrifice cash out at turn end, and pay for the privilege with delayed self-damage.

## What carries over

| Morimens | Sabina in Bloomdrawn |
|---|---|
| Sacrifice: flat pure damage per stack at turn end, then halve; persists between battles | **Sacrifice:** damage equal to stacks, ignoring Shield, at the end of the party's turn, then halve (rounded down). It lasts for the combat; enemies do not persist between Bloomdrawn fights. |
| Birth Ritual: each stack converts 1% of Active/Tentacle damage taken into Sacrifice, capped, removed at turn end | **Offering Rite:** each stack converts 1% of card, ultimate and Tentacle-volley damage taken into Sacrifice, capped at 20, fractions accumulate across hits, removed at turn end after Sacrifice ticks. |
| Rouse/talent: 35–70% or 50% of damage dealt becomes Sacrifice | **Votive Debt:** 25% of Sabina's card and ultimate damage becomes Sacrifice at P0; 35% at P1; The Heart's Vow adds 15 percentage points. |
| Exalt: Shield, 20 Birth Ritual, five hits on the highest-HP enemy with a Tentacle bonus, Self-Sacrifice next turn | **The Offered Heart:** Shield, 10 Offering Rite to all enemies, five hits on the highest-HP enemy, then a Tentacle volley, and 5% Self-Sacrifice owed next turn. |
| Abyss Hymns: 0 cost, +2 Arithmetica, draw 2, 5% Self-Sacrifice next turn; discarded clears it | **Hymn of Debt:** 0 cost, +1 Mana, draw 2, owe 4% Self-Sacrifice next turn; discarded from hand, it removes 4% owed instead. |
| Uteri Somnia: Exalt and Birth Ritual boosts; seeds Sacrifice on the least-Sacrificed enemy at turn end | **Sabina's Votive Heart:** makes Offering Rite stronger per stack, and seeds Sacrifice on the enemy with the least Sacrifice three times at end of turn, before Tentacles and the tick. |
| Rouse timing, Life Seal, stances and *Waltz of Lemuria*, Arithmetica/Aliemus/Keyflare, realms, Over-Exalt | Left out. Her Rouse-like power-up is **The Heart's Vow** (Transcend); her stance-switching burst is replaced by the Offering Rite → ultimate → volley → Sacrifice window. |

## New mechanics

### Sacrifice (enemy status)

- Stacking, additive. Can sit on any enemy, including enemies that gained it without Sabina.
- **Tick:** at the end of the party's turn, in the status-tick phase after Tentacles (with Bleed and Poison), the enemy takes damage equal to its Sacrifice stacks, **ignoring Shield**.
- **Decay:** after dealing that damage, its Sacrifice becomes `floor(stacks / 2)` (halved, rounded down). One stack deals 1 and is gone; 27 deals 27 and leaves 13.
- The tick cannot crit, is not increased by Weak or Vulnerable, and is not "damage dealt by a card or ultimate": it never triggers Votive Debt or Offering Rite.
- Under P5, the enemy keeps `floor(stacks × 3 / 4)` after the tick instead of `floor(stacks / 2)`.
- Unlike Bleed (damage ignoring Shield, loses 1 per tick) and Poison (damage blocked by Shield, never decays), Sacrifice is a front-loaded debt: it hits hard now and decays sharply unless fed again.

### Offering Rite (enemy status)

- Stacking, additive, **maximum 20 stacks**; extra stacks are wasted.
- Each stack adds **1%** of the damage the enemy takes from cards, ultimates and Tentacle volleys as Sacrifice. At 10 stacks, every qualifying hit converts 10% of its damage into Sacrifice.
- **Qualifying damage:** party card damage, ultimate damage and Tentacle-volley hits. Enemy damage, enemy self-damage, Bleed, Poison and Sacrifice ticks do not qualify and never trigger Offering Rite.
- **Damage dealt** is the hit's damage number before Shield absorbs it. A 30-damage Strike into a Shield still counts as 30 for Votive Debt and Offering Rite.
- **Fractions accumulate.** Conversion uses a per-enemy hidden remainder: at 10 stacks, each 9-damage Tentacle hit adds 0.9. Two hits add 1.8, applying 1 Sacrifice and carrying 0.8. The remainder resets when Offering Rite is removed or the combat ends.
- **Removal:** at end of turn, after Tentacles and after the Sacrifice tick, all Offering Rite is removed. It is a one-turn window by design.
- P4's The Offered Heart adds more stacks; The Heart's Vow and Rite of Offering stack with it, up to the 20 cap.

### Self-Sacrifice owed (party debt)

- A hidden percentage owed by the party, not an enemy status. Sources add percentage points; “owe 4%” adds 4, “owe 5%” adds 5.
- At the **start of your next turn**, the party loses `floor(owed% × party max HP)` HP, **ignoring Shield**, and the debt is cleared. If the combat ends before that turn starts, nothing is paid.
- Multiple debts in the same turn add together (for example, Hymn of Debt and The Offered Heart in one turn owe 9%).
- Hymn of Debt discarded from the hand and Sin Eater each remove up to 4 percentage points of debt owed, never below 0.
- This is party HP loss, so it can trigger effects that watch the party's HP (Field Satchel and Field Dressing interactions apply as normal); it is not damage dealt by an enemy.

## The kit

| | Cost | Text |
|---|---|---|
| **Passive: Votive Debt** (w) | — | Whenever Sabina's cards or ultimate deal damage, inflict Sacrifice equal to 25% of the damage dealt on the target. |
| **Strike** | 1 | Deal 2.5 × Attack damage. |
| **Defense** | 1 | Gain 2.25 × Defense Shield. |
| **A: Rite of Offering** (w) | 2 | Inflict 6 Offering Rite on all enemies. Gain 1 × Defense Shield. Draw 1 card. |
| **B: Hymn of Debt** (w) | 0 | Gain 1 Mana. Draw 2 cards. Owe 4% Self-Sacrifice at the start of your next turn. If discarded from your hand unplayed, remove 4% Self-Sacrifice owed instead. |
| **Transcend: The Heart's Vow** (w) | 4 | Inflict 8 Offering Rite on all enemies. For the rest of combat, Votive Debt inflicts 15% more of the damage dealt as Sacrifice. Transcend. |
| **Ultimate: The Offered Heart** (w) | — | Gain 2 × Defense Shield. Inflict 10 Offering Rite on all enemies. Deal 1 × Attack damage 5 times to the enemy with the highest HP. Then trigger a volley. Owe 5% Self-Sacrifice at the start of your next turn. |
| Transcended | — | Gain 2 × Defense Shield. Inflict 15 Offering Rite on all enemies. Deal 1.2 × Attack damage 5 times to the enemy with the highest HP. Then trigger a volley. Owe 5% Self-Sacrifice at the start of your next turn. |
| Reward: **Penitent Scourge** (w) | 1 | Deal 0.8 × Attack damage 3 times to an enemy. |
| Reward: **Sin Eater** (w) | 1 | Remove 4% Self-Sacrifice owed. Gain 1 × Defense Shield. Draw 1 card. |

The Heart's Vow exhausts and charges her ultimate by 35, as every Transcend does. Penitent Scourge and Sin Eater are offered after normal fights like other reward cards. No card here has Retain, Ritual or Fleeting.

**Targeting notes.**
- **The Offered Heart:** targets the living enemy with the highest **current** HP when the five hits begin; ties go to the earlier slot. If it dies before all five hits land, the remaining hits fizzle, then the volley fires if enemies remain.
- **Penitent Scourge:** one chosen enemy; all three hits land on it unless it dies, after which remaining hits fizzle.
- **Votive Debt:** rounds down per hit, as usual, and does not carry fractions. A 9-damage hit inflicts 2 Sacrifice, not 2.25.
- **The Heart's Vow:** adds 15 percentage points to Votive Debt for the rest of combat; it does not replace P1. With P1 and The Heart's Vow, Votive Debt converts 50% of her card and ultimate damage.

## Why these numbers

- **Base stats and basics.** At 12 Attack / 12 Defense, Strike deals 30 and Votive Debt adds 7 Sacrifice; Defense gives 27 Shield; Rite of Offering gives 12 Shield on top of 6 Offering Rite on every enemy and a card. Rite of Offering is a setup turn that still defends and cycles; it is not a damage card.
- **Votive Debt.** 25% at P0 is roughly a quarter of her own card and ultimate damage as Sacrifice on the hit, then half again next turn. P1 raises it to 35%; The Heart's Vow adds 15 points (40% at P0, 50% with P1). All of it is delayed and decays, so a fight that ends this turn gets one tick, while a long fight sees much more.
- **Offering Rite.** 1% per stack, cap 20. The cap matters because Rite of Offering (6), The Heart's Vow (8) and The Offered Heart (10, or 15 Transcended) can overlap; P4's 15 and 20 reach the cap quickly. Fractions matter at low levels: a 9-damage Tentacle hit at 10 Rite contributes 0.9 toward a whole Sacrifice stack instead of rounding to nothing.
- **The Offered Heart.** At level 1 with five Tentacles at 12 damage per hit and no other modifiers: 24 Shield, 10 Offering Rite on all enemies, five 12-damage hits (60) to the highest-HP enemy, then a 60-damage volley. Votive Debt adds 15 Sacrifice from the hits; Offering Rite adds 6 from the hits and 6 from the volley, 12 total; the enemy's Sacrifice reaches 27, ticks for 27 ignoring Shield, and keeps 13. Next turn begins with 5% Self-Sacrifice owed. That is a free ultimate that needs some Tentacle support and a real cost to feel finished.
- **Self-Sacrifice.** 4% for Hymn of Debt and 5% for the ultimate are small enough to survive once and large enough that stacking them hurts. In a level-1 party near 200–210 max HP they are about 8–11 HP each; at level 40 they keep pace as a share of the party pool.

## Potential

- **P1:** Votive Debt inflicts Sacrifice equal to 35% of the damage dealt, up from 25%.
- **P2:** shared stats (+10% HP, +3 Attack, +3 Defense).
- **P3:** Rite of Offering costs 1.
- **P4:** The Offered Heart inflicts 5 more Offering Rite on all enemies and its hits deal +0.2 × Attack damage. Base becomes 15 Offering Rite and 1.2 × Attack per hit; Transcended becomes 20 Offering Rite and 1.4 × Attack per hit.
- **P5:** Sacrifice keeps three quarters of its stacks, rounded down, when it ticks, instead of half.

## Signature: Sabina's Votive Heart (w)

SSR, main stat Attack (30, placeholder).

- **Offering Rite, strengthened:** while the wielder is in the party, Offering Rite inflicts 25% more Sacrifice per stack (+0), 37.5% more at +5. At +0 that is 1.25% of damage dealt per stack instead of 1%; at +5 it is 1.375%. The bonus scales with the standard weapon power steps, like other signatures.
- **End-of-turn seeding:** at the end of your turn, inflict Sacrifice equal to 0.25 × the wielder's Attack on the enemy with the least Sacrifice (living enemies only; ties go to the earlier slot), repeating 3 times and choosing again after each repeat. It resolves before Tentacles and before Sacrifice ticks, so stacks it places count toward that turn's tick. Each placement rounds down.
- The Rite boost applies to any Offering Rite on the field while the wielder is in the party. The seeding works for any wielder; it is strongest on Sabina because she both feeds and cashes out Sacrifice.
- The second effect is fixed at 0.25 × Attack across reinforcement steps; the Rite boost scales with power. Numbers are placeholders.

## Play pattern and worked examples

**The intended burst window.** Rite of Offering or The Heart's Vow first, Hymn of Debt for Mana and cards, then The Offered Heart. The five hits and the following volley all run under Offering Rite; the final volley hits just before Sacrifice ticks, so Tentacle hits feed the same turn's tick. Votive Debt taxes every Sabina hit along the way. The next turn opens with Self-Sacrifice due unless the fight is already over.

**Example: Rite of Offering, then Strike (one enemy, P0, no signature).**
- Rite of Offering: 6 Offering Rite, 12 Shield, draw 1.
- Strike: 30 damage. Votive Debt adds 7 Sacrifice (7.5 rounded down). Offering Rite adds 1 (6% of 30 = 1.8, carrying 0.8 for later hits).
- End of turn: 8 Sacrifice ticks ignoring Shield, leaving 4. Next turn's tick is 4, leaving 2.

**Example: Hymn of Debt and debt management.**
- Playing Hymn of Debt gives 1 Mana and draws 2, and owes 4% next turn. Firing The Offered Heart the same turn makes it 9% owed.
- If the fight ends this turn, nothing is paid. If an unplayed Hymn of Debt is discarded at cleanup, it removes 4% of what is owed; Sin Eater removes another 4%.
- Playing Hymn of Debt and letting it be discarded are both valid: played, it is this turn's engine; unplayed, it pays down the ultimate's bill.

**Example: P5 over time.** At 20 Sacrifice, P0 ticks 20 and leaves 10; P5 ticks 20 and leaves 15. Left unfed, P0's remaining ticks total 20 + 10 + 5 + 2 + 1 = 38 from that debt; P5's total 20 + 15 + 11 + 8 + 6 + 4 + 3 + 2 + 1 = 70 (ignoring new Sacrifice added in between). P5 roughly doubles the lifetime of a debt.

**Mixed teams.** She does not need Tentacles: Votive Debt, her five-hit ultimate and Penitent Scourge all convert on their own, and Rite of Offering still turns the party's card and ultimate hits into Sacrifice. Rapture teams simply get the extra turn-end volley conversion and an ultimate volley as well.

## Balance and lab notes

- **Rapture already tops the lab.** Sabina adds no Tentacles and no potency, which is deliberate: Rapture already has more Tentacle sources than it needs. She still converts Tentacle volleys into Sacrifice through Offering Rite, so test her in pure Rapture with and without her, in 3:1 Rapture teams, and against the current best Rapture quartet. If she pushes Rapture further than the targets allow, the cleanest knobs are: Offering Rite's conversion per stack (1% → 0.75%), its cap (20 → 15), Votive Debt's base share, and P5's retained share (3/4 → 2/3).
- **The lab's default player may undersell her.** She wants Rite of Offering and The Heart's Vow before her ultimate, and it has to weigh Hymn of Debt's 4% delayed HP against the Mana and cards. Measure with a sequence-aware player beside the default survival-first player and report both; do not tune her from the default player alone.
- **Watch Self-Sacrifice stacking.** Ultimate + Hymn of Debt is 9% owed in one turn; two Hymns plus ultimate is 13%. That is intended to be dangerous, but watch average HP lost at Depth 45–50, especially with low-heal teams.
- **Watch P5 with heavy feeding.** Keeping 3/4 means a big Sacrifice pile decays slowly while the team keeps adding to it. If P5 becomes the dominant power spike, lower the retained share before touching the base kit.
- **Numbers are placeholders.** All percentages, stacks, caps and hit counts are starting points for the lab, not final balance.

## What the engine needs

No new character-name checks; these are generic statuses and mechanics.

- **`Sacrifice` status:** additive stacks; at `statusTick`, deal damage equal to stacks with `loseHp` carrying its status id (ignoring Shield) and then keep `floor(stacks × keep)` with `keep` 1/2 normally and 3/4 under P5. Tick events carry the enemy as source/target (as Bleed does), so they never trigger Sabina's own damage triggers. The keep fraction should be a passive modifier, not a hard-coded Sabina check.
- **`Offering Rite` status:** additive stacks, cap 20. On qualifying `damageDealt` events against its bearer (party card, ultimate or Tentacle-volley damage; no `status` tick events), add `eventAmount × stacks × rate` to a per-enemy fractional accumulator, apply whole Sacrifice stacks, keep the remainder, and remove the status at end of turn after the Sacrifice tick. Default rate is 1% per stack; the signature replaces it with `1% × (1 + 0.25 × p)` while its wielder is in the party. Remainders clear with the status and at combat end.
- **Votive Debt:** a `damageDealt` trigger filtered to Sabina's cards/ultimate (`source: 'self'` and the event belongs to her card or ultimate; not status ticks), applying `Sacrifice` to `eventTarget` equal to `floor(share × eventAmount())`. Share is 25% base, 35% at P1, plus 15 percentage points while The Heart's Vow's lasting buff is active. The buff and P1 add rather than replace.
- **Self-Sacrifice owed:** a hidden party-side percentage counter. `owe` adds; `reduce` subtracts and clamps at 0. At `turnStart`, if owed is above 0, call `loseHp(percentOf(owed, 'maxHp'), { target: 'party' })` and clear it. Clear at combat end without payment. It ignores Shield and counts as party HP loss for other triggers.
- **Hymn of Debt discard effect:** needs a discard/unplayed-leave-hand trigger distinct from "played" (cleanup discards and card-effect discards both count; playing the card does not). It removes up to 4 points of Self-Sacrifice owed. The card is not Fleeting or Retain.
- **The Offered Heart targeting:** choose the living enemy with the highest current HP at the start of the repeated damage (ties: earlier slot); repeat the hit five times; stop if it dies; then trigger a normal Rapture volley. The ultimate's effects run in listed order (Shield, Offering Rite, hits, volley, Self-Sacrifice debt), so the hits and volley benefit from the Offering Rite applied first.
- **P4 variant:** two ultimate variants (P4 base and P4 Transcended) carrying 15/20 Offering Rite and 1.2/1.4 × Attack; no engine change beyond the existing P4 data pattern.
- **Sabina's Votive Heart:** a weapon with a party-wide modifier to Offering Rite's rate (`1 + 0.25 × p`), plus a `turnEnd` trigger (same timing as other scheduled end-of-turn effects, before Domain Tentacles and status ticks) that picks the living enemy with the least Sacrifice, applies `floor(0.25 × Attack)` Sacrifice using the wielder's Attack, and repeats 3 times, re-picking after each. The signature's Rite boost has no effect if no Offering Rite exists; its seeding still works for any wielder.
- **Preview and UI:** the client reads engine previews as usual. Previews should show the Sacrifice added by Votive Debt where deterministic (non-crit hit previews), the current Offering Rite on each enemy and the Sacrifice tick before it halves, and the Self-Sacrifice owed for next turn. Do not compute these in app code.
- **Tests the live project should add:** Sacrifice tick, Shield bypass, halving to zero, P5 retention; Offering Rite fractional carry across small hits, non-qualifying status ticks, cap 20, removal after the tick; Votive Debt on card, ultimate, multi-hit, Shield-absorbed hit and critical hit; Votive Debt never firing from Sacrifice, Bleed or Poison; Hymn of Debt played vs discarded at cleanup vs discarded by a card; Self-Sacrifice stacking, payment, death/fight-end clearing, Sin Eater and discard reductions; ultimate highest-HP target, mid-sequence death and volley; signature Rite rate at +0 and +5 and end-of-turn seeding order before Tentacles/ticks; P4 and P5 variants; kit scenarios for every card, passive, reward, ultimate and Potential change.

## The look

- **Pitch:** 23. The cult's beloved idol: soft, alluring and a little unsettling, with a sweet worshipping smile. She offers enemies as debts and lets the debt come due.
- **Face and hair:** candle-wax ivory skin, large luminous green-gold eyes with dark lashes, full lips curved in a gentle, knowing smile and a soft, pretty face. Her very long wavy pale lilac hair fades to ivory at the tips, with two thin braids at her temples tied in crimson cord; a thorned antique-gold circlet rests on her brow.
- **Figure:** a soft hourglass — full bust, narrow waist, rounded hips, long legs — shorter and softer than Faustina's lush figure, Lian's statuesque athletic build or Beatrix's sleek height.
- **Clothing:** an off-shoulder bruise-violet velvet bodice with a deep neckline and gold teardrop clasps, a tightly wrapped candle-wax ivory silk sash around her waist embroidered with small green-gold eyes, and a long layered violet-over-ivory skirt slit high on one leg. Strappy dark sandals with gold anklets; a short violet hooded mantle slips off her shoulders behind her arms; crimson cords wind around her forearms and waist, and a fine gold body chain crosses her collarbones.
- **Silhouette and pose:** she stands with her weight on one hip, both hands cradling a glowing heart-shaped gold reliquary at her waist. A curved ceremonial offering knife with a gold heart pommel hangs at her sash. At her feet, a chalk circle holds four smooth violet tentacles: two curl around her calves, two rise beside the reliquary like attendants. No towering silhouette — she is a small, bright, dangerous centre in a wide dark chapel.
- **Colours:** bruise violet, candle-wax ivory, sickly green-gold, pale lilac, antique gold, wine-red cords.
- **Bloom relationship:** ordinary Rapture devotion; the tentacles rise from the chalk circle rather than her body, and nothing grows on her skin. The green-gold glow in the reliquary and her eyes is the Bloom's light in the chapel.
- **Never:** anything from the sea; suckers on the tentacles; vines, flowers or extra growths on her skin; a childlike silhouette (she is an adult woman of 23); heavy robes that hide her figure; legible lettering on the knife, reliquary or chalk circle.

**Sprite brief (for `art/briefs/sabina.txt`):** Facing right: body and face turned toward the right edge of the image. A soft, alluring young woman of 23, an offering saint, with candle-wax ivory skin, large luminous green-gold eyes with dark lashes, full lips curved in a sweet, slightly unsettling worshipping smile, and very long wavy pale lilac hair fading to ivory at the tips, with two thin braids at her temples tied in crimson cord. A thorned antique-gold circlet rests on her brow. She has a soft hourglass figure with a full bust, narrow waist, rounded hips and long legs. She wears an off-shoulder bruise-violet velvet bodice with a deep neckline and gold teardrop clasps, a tightly wrapped candle-wax ivory silk sash embroidered with small green-gold eyes around her waist, and a long layered violet-over-ivory skirt slit high on one leg, with strappy dark sandals and gold anklets. A short violet hooded mantle slips off her shoulders behind her arms, crimson cords wind around her forearms and waist, and a fine gold body chain crosses her collarbones. In both hands she cradles a glowing heart-shaped gold reliquary with a soft green-gold flame inside; a curved ceremonial offering knife with a gold heart pommel hangs at her sash. At her feet a chalk circle holds four smooth violet tentacles, two curling around her calves and two rising beside the reliquary. Bruise violet, candle-wax ivory, sickly green-gold and pale lilac palette with antique gold and wine-red cords; nothing from the sea, no suckers, no vines or extra growths on her skin.

**Signature icon brief (for `art/briefs/votive-heart.txt`, rewritten from the picked sprite with `--like`):** Sabina's Votive Heart, drawn alone as one object and nothing else: a heart-shaped reliquary of antique gold, whole, seen at a three-quarter angle, its front opened in a cage of curving gold ribs around a soft green-gold flame, a ring of small gold thorns around its rim, and a crimson cord tied around its narrow base with two loose ends and a gold teardrop pendant. No hand, no person, no text.

**Card-art subjects (no playable character in any of them):**
- **Rite of Offering:** a chalk circle on dark flagstones around a heart-shaped gold dish, six small ivory candles at its points, curling chalk-white sigils inside the ring and a thin crimson cord tied across it.
- **Hymn of Debt:** an open hymnal of blank ivory pages, its spine bound in crimson cord, a soft green-gold flame rising from between the pages and one small gold coin resting in a drop of melted wax.
- **The Heart's Vow:** a golden heart-shaped reliquary bound shut with crimson cords and thorny gold filigree, a steady green-gold flame behind its ribs, and eight small ivory votive candles arranged in a ring around its base.
- **The Offered Heart:** a great heart-shaped gold reliquary burst open like a monstrance, a soft green-gold flame pouring upward in five narrow tongues, ten tall ivory candles ringing it and crimson cords snapped apart at its base.
- **Penitent Scourge:** a three-tailed penitent's scourge of braided crimson leather tipped with small gold thorns, caught mid-crack, with three parallel trails of soft green-gold light behind it.
- **Sin Eater:** a round ivory shield-tablet with a gold rim, four blackened wax knots melting off its face into soft green-gold smoke, and one blank parchment slip tucked behind it.

## Build order for the live project

1. **Engine first, generic.** Add the Sacrifice and Offering Rite statuses, the Self-Sacrifice debt counter, discard-effect trigger for Hymn of Debt, highest-HP / least-Sacrifice targeting helpers, the P5 Sacrifice keep modifier, and the signature's Rite-rate modifier and end-of-turn seeding trigger. None of these branches on Sabina's ID. Cover them with the rules tests listed above.
2. **Content second.** Add Sabina's character file (Hybrid 50 / 12 / 12), her cards, reward cards, P1–P5 variants, The Offered Heart and its Transcended form, and Sabina's Votive Heart. Write kit scenarios for each card, passive, reward, ultimate and Potential change, and make the content validator accept the new status references.
3. **Lab third.** Pure Rapture with and without her, 3:1 Rapture teams, mixed teams without Tentacles, and whole-run targets. Use both the default survival-first player and a sequence-aware player that plays Rite of Offering / The Heart's Vow before The Offered Heart and weighs Hymn of Debt's HP debt. Tune from the curves; this note's numbers are placeholders.
4. **Art after the kit is built and the owner signs off feel.** Generate sprites with a Rapture Domain-mate as `--ref` (for example `isadora.png` or `perpetua.png`); the owner picks. Then rewrite the weapon-icon brief from the picked sprite and generate with `--like`, do portraits with `--like`, and card art from the subjects above. Keep the age (23), the soft hourglass figure, the garment counts and the reliquary/knife continuity through every later asset.
5. **Join last.** Add Sabina to the roster and character banner pool, and Sabina's Votive Heart to the weapon pool, once the owner has signed off art and playtest feel.

## Approved direction and open items

- **Approved:** the Murphy: Fauxborn-inspired Sacrifice engine for a new Rapture Hybrid, **Sabina, the Offering Saint (w)** — Sacrifice ticks ignoring Shield then halves; Offering Rite converts 1% per stack of card, ultimate and Tentacle-volley damage into Sacrifice, up to 20 stacks, removed at turn end; Votive Debt converts 25% of her card and ultimate damage; ultimate The Offered Heart gives Shield, Offering Rite, five highest-HP hits, a volley and 5% Self-Sacrifice owed next turn; Hymn of Debt is the 0-cost Mana/draw engine with 4% Self-Sacrifice owed and a discard rebate; The Heart's Vow is her Transcend; P1–P5 as listed; signature Sabina's Votive Heart; the visual direction above (23, soft hourglass, ivory skin, pale lilac hair, violet/ivory outfit, heart reliquary, tentacles from a chalk circle).
- **Left to the lab and build:** all numbers; whether Offering Rite's rate or cap needs lowering once Rapture teams are measured; whether Hymn of Debt's Mana/draw is too strong or Self-Sacrifice too punishing; the working names; and the final art picks. No existing character changes.

## Sources

- [Kaiden.gg — Murphy: Fauxborn Build Guide](https://www.kaiden.gg/morimens/characters/murphy-fauxborn/)
- [Kaiden.gg — Uteri Somnia Wheel of Destiny](https://www.kaiden.gg/morimens/wheels/uteri-somnia/)
- [Kaiden.gg — Should You Pull: Murphy: Fauxborn](https://www.kaiden.gg/morimens/guides/should-you-pull-murphy-fauxborn/)
- [gacha.gg — Morimens mechanics: realms, card types and keywords](https://www.gacha.gg/morimens/mechanics)
- [morimens.org — Murphy: Fauxborn Build and Team Guide (V2.7)](https://morimens.org/awakeners/murphy-fauxborn/)
