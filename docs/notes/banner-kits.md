# Banner kits: draft for owner review (M5.2)

Status: **reviewed by the owner, 25 Oct** (his answers are folded in below; the choices left to me are marked "my call"). Built from the kit directions in DESIGN.md ("Kits and looks") and shaped like the approved starter kits (`docs/notes/starter-kits.md`). Dupe levels are Potential, P1–P5 (called C1–C5 when this was written; owner, 15 Nov); card variant IDs keep the old suffix (`virelle.open-the-wound-c3`). Numbers are placeholders for tuning, and Spirit's are to be checked against Rapture before he plays them (below).

## Shared rules (as for the starters)

- Strike: 1 Mana, deal 6 + Attack damage. Defense: 1 Mana, gain 5 + Defense Shield. Both charge their owner's ultimate by 10.
- Transcend: exhausts, charges its owner's ultimate by 35, and upgrades the ultimate for the combat.
- Dupes: P1 changes the passive, P2 the stats, P3 a Flavour card, P4 the ultimate, and P5 is a capstone (DESIGN.md). **P2 is one rule for everyone for now:** +10% HP (rounded) and +1 Attack and +1 Defense. It will likely be revised as characters gain features and stats (owner).

## Stats (placeholder)

| | HP | Attack | Defense | Strike | Defense card |
|---|---|---|---|---|---|
| Virelle | 45 | 6 | 2 | 12 | 7 Shield |
| Isadora | 50 | 5 | 3 | 11 | 8 Shield |
| Kibane | 50 | 5 | 3 | 11 | 8 Shield |
| Hester | 55 | 4 | 4 | 10 | 9 Shield |

All four together have 200 HP (the starters have 210).

## Virelle, the Open Wound: Flesh, striker

| | Cost | Text |
|---|---|---|
| **Passive: Opened Vein** (combat) | — | The first time each turn you apply Bleed, gain 1 Embryo. Her Strike deals 10% more for each Strike played before it this turn. |
| **Strike** | 1 | Deal 6 + Attack damage. Consume 1 Embryo: apply 6 Bleed and add a free Fleeting copy to your hand (owner, 27 Oct). The number on the card grows live with each Strike played; the 10% is explained in her passive (owner). |
| **A: Suture Cut** | 2 | Deal 3 + Attack damage. Apply 9 Bleed. |
| **B: Open the Wound** (spender) | 2 | Deal 4 + Attack damage. Consume 2 Embryo: the enemy loses HP equal to twice its Bleed. |
| **Transcend: Thorn-Spur Bloom** | 3 | Apply 9 Bleed to all enemies. Gain 2 Embryo. Transcend. |
| **Ultimate: Thousand Cuts** | — | Deal 3 + Attack damage to all enemies 5 times. Each hit applies 1 Bleed. |
| Transcended | — | As above, 7 times. |
| Reward: **Bloodletting** | 1 | Apply 12 Bleed. |
| Reward: **Thorn Spur** | 1 | Deal 3 + Attack damage twice. |

Bleed stacks on her cards were tripled and her Strike became a combo in the Flesh tuning (owner, 27 Oct; below). Her Bleed feeds her Embryo, and the Embryo spent detonates it, so she runs her own loop and grows with Maelia. The detonation leaves the Bleed in place (owner). Her ultimate hits every enemy, for some wow factor, since ultimates fire rarely (owner).

**Dupes:** P1, Opened Vein gains 2 Embryo. P3, Open the Wound's detonation is three times its Bleed. P4, Thousand Cuts hits 2 more times. P5, Bleed on enemies no longer loses a stack when it ticks, whoever applied it (owner).

## Isadora, the Ecstatic: Rapture, spender and scaler

| | Cost | Text |
|---|---|---|
| **Passive: Rapt** (combat) | — | The first time each turn a card triggers a volley, Tentacles deal +1 damage for the rest of combat. |
| **A: Ankle Bells** | 2 | Gain 2 Tentacles. Tentacles deal +1 damage for the rest of combat. |
| **B: Ecstatic Spin** (spender) | 4 | Trigger a volley twice. |
| **Transcend: The Veil Torn** | 4 | Gain 3 Tentacles. Trigger a volley. Transcend. |
| **Ultimate: Dance of Bells** | — | This turn, every volley hits twice, the end-of-turn attack included. |
| Transcended | — | As above, and trigger a volley now. |
| Reward: **Petal Ribbon** | 1 | Tentacles deal +1 damage for the rest of combat. Draw 1 card. |
| Reward: **Ribbon Lash** | 2 | Deal 3 + Attack damage. Trigger a volley. |

Agathe builds the Tentacle count; Isadora raises the damage per hit and spends it in volleys, so the two multiply. A volley that hits twice fires as two volleys, one after the other: every hit takes whichever enemy has the lowest HP at that moment, so the second pass picks its targets from the HP the first left, and passes the dead by.

**Dupes:** P1, Rapt gives +2. P3, Ecstatic Spin costs 3. P4, Dance of Bells also gains 2 Tentacles. P5, Rapt answers every volley a card triggers, not only the first each turn (owner, 15 Nov; it was a second end-of-turn attack, below).

**P5, revisited (owner, 15 Nov; `npm run lab:potential -- --isadora`). Chosen: Rapt on every volley from a card.** Her P5 makes the Rapture party (Agathe, Isadora, Leonora, Hester) deal +168% over 20 turns against everyone at P0; Virelle's whole set gives Flesh +59% and Kibane's Spirit +65%. P1–P4 alone already give +65% (P1's Rapt +29%), so no capstone brings her whole set down to theirs; what the P5 step itself adds is the lever. The alternatives, all from operations the engine has (level 40, every ascension, 30 seeds, one dummy; three dummies give the same, since her party hits one target at a time):

| P5 | 20 turns, vs P0 | vs P4 | 10 turns, vs P0 | vs P4 |
|---|---:|---:|---:|---:|
| Now: Tentacles attack twice at end of turn | +168% | +63% | +151% | +71% |
| The second attack at half damage | +116% | +31% | +99% | +36% |
| The second attack only with 10 or more Tentacles | +166% | +61% | +140% | +64% |
| Rapt answers every volley from a card, not only the first | +116% | +31% | +71% | +17% |
| Ecstatic Spin triggers a volley three times | +95% | +18% | +61% | +10% |
| Nothing, for comparison | +65% | 0% | +47% | 0% |

- The second attack doubles the end-of-turn volley, Rapture's main damage, from turn 1 (+76% on turn 1 alone).
- Gating it at 10 Tentacles changes little: the party passes 10 by about turn 5.
- Rapt on every card volley grows with the fight (+18% on turn 1, +82% on turn 10, +205% on turn 20 against P0), so it snowballs as Rapture should, and it pays for playing her volley cards.
- For the other P5 steps over P4: Kibane's about +49%, Hester's +7%, Virelle's none in the lab (Bleed keeping its stacks barely shows against one dummy).

## Kibane, the Nine-Tailed: Spirit, Ritual nuker

| | Cost | Text |
|---|---|---|
| **Passive: Foxfire** (combat) | — | At combat start, gain 2 Essence (owner, 5 Dec). At end of turn, gain 2 Essence for each Ritual in hand. When you play a Ritual, charge Kibane's ultimate by 10. |
| **A: Foxfire Rite** (Ritual) | 5 | Deal 4 + 10 × Essence damage to all enemies (owner, 5 Dec). |
| **B: Shrine Bell** | 2 | Gain 2 Essence. If you hold a Ritual, gain 1 more. |
| **Transcend: The Ninth Tail** | 4 | Gain 3 Essence. Create a Foxfire Wisp in your hand. Transcend. |
| Generated: **Foxfire Wisp** (Ritual) | 3 | Deal 6 × Essence damage to all enemies (owner, 5 Dec). Exhausts. Lasts the combat. |
| **Ultimate: Kyubi's Judgement** | — | Consume all Essence. Deal 10 + 8 × Essence consumed damage to all enemies. |
| Transcended | — | As above, 12 × Essence consumed. |
| Reward: **Fox Lantern** | 1 | Gain 1 Essence. Draw 1 card. |
| Reward: **Gauntlet Rake** | 2 | Deal 5 + Attack damage. Gain 1 Essence. |

Her ultimate is Spirit's one exception: it spends the shared Essence, Anthe's included, so firing it is a real choice in a Spirit party. Foxfire Rite scales harder than Votive Candle but starts weaker. Her passive pays her for holding, so she grows her own nukes and rewards the delay; with Anthe beside her, each held Ritual gives 4 Essence a turn (owner; doubled from 2 after the lab, 27 Oct). Her ultimate hits every enemy, as Virelle's does (owner).

**Dupes:** P1, Foxfire charges 15. P3, Foxfire Rite deals more per Essence (drafted as 4 + 6 × against the old 5 ×; in M5.4 12 × against today's 10 ×, the same fifth more; the owner kept it for now, 29 Oct). P4, Kyubi's Judgement deals +2 per Essence consumed. P5, after Kyubi's Judgement, gain back half the Essence consumed (rounded down).

## Hester, the Snare-Warden (w): Unbound, debuff and control

| | Cost | Text |
|---|---|---|
| **Passive: Hunter's Patience** (combat) | — | When an enemy skips an action or Falters, it gains 2 Vulnerable. |
| **A: Weighted Net** | 2 | Apply Delay to an enemy. Apply 1 Weak to it. |
| **B: Bone Whistle** | 2 | Apply 1 Weak and 1 Vulnerable to all enemies. Draw 1 card. |
| **Transcend: Iron Hooks** | 3 | Apply 2 Vulnerable to all enemies. Transcend. |
| **Ultimate: The Snare Closes** | — | Stun every enemy: each loses its shown action, and its next is revealed. |
| Transcended | — | As above, and apply 2 Weak to all enemies. |
| Reward: **Pitfall** | 1 | Apply 2 Vulnerable to an enemy. |
| Reward: **Tangle Line** | 1 | Gain 4 + Defense Shield. Apply 1 Weak to all enemies. |

Elites and bosses resist control, so on them Delay and Stun land as Falter, and her passive still pays. She makes any team's damage land harder, as Unbound should. The Snare uses the Stun status the game already has (a badge on the enemy, its intent skipped); an enemy that should retry a lost action does so in its own intent cycle (owner).

**Dupes:** P1, Hunter's Patience gives 3 Vulnerable. P3, Weighted Net costs 1. P4, The Snare Closes also applies 2 Vulnerable to all enemies. P5, the Weak and Vulnerable she applies last 1 turn longer.

## Spirit against Rapture

The owner's concern: Spirit gives up hand space for a delayed payoff, so play for play its cards must out-damage the other Domains by a good margin once Essence scales. If steady 2–3 cost cards every turn do better, juggling 5-cost Rituals and turns with no damage isn't worth it. Kibane's ultimate also resets the Essence count, while Rapture only snowballs.

A rough count with the drafted numbers agrees. By turn 6 a Rapture pair might hold about 13 Tentacles at 6 damage per hit: about 78 every end of turn, and 156 more from an Ecstatic Spin. A Spirit pair holding two Rituals might have about 20 Essence, so a Foxfire Rite deals about 104. Spirit's numbers look too low, but this count ignores the draw, the hand limit and short fights, so it can't set numbers.

**Plan (my call):** once the four are content, a lab script (`tools/lab/`) plays seeded fights against a large dummy with a simple player, for a Flesh, a Rapture and a Spirit pair, each with Leonora and Hester. Spirit is played two ways, firing Rituals at once and holding them until cheap. It reports damage per turn over turns 1–10 and damage per card played. I bring you the curves and proposed numbers before you play them. Levers if Spirit trails: more damage per Essence on Rituals, Kibane's ultimate keeping some Essence at P0, or more Essence for held Rituals. It's a measuring tool, not a test.

**Lab results (26 Oct, `npm run lab`, 200 seeds, ultimates fired when charged).** Mean damage dealt; the full per-turn tables come from the command. The player is simple and the dummy never attacks, so read the shape, not the exact numbers.

| Party | Turns 1–4 | Turns 1–6 | Turns 1–10 | Turn 10 alone | Per card |
|---|---:|---:|---:|---:|---:|
| Flesh (Maelia, Virelle) | 75 | 133 | 329 | 60 | 8 |
| Rapture (Agathe, Isadora) | 308 | 720 | 2,307 | 516 | 62 |
| Spirit, fire at once (Anthe, Kibane) | 143 | 337 | 1,018 | 172 | 28 |
| Spirit, hold until cost 2 | 139 | 323 | 1,008 | 198 | 27 |
| Spirit with Rituals ×2 per Essence and 2 Essence per held Ritual (fire) | 356 | 864 | 2,225 | 330 | 61 |
| the same, held | 349 | 848 | 2,237 | 397 | 59 |

- Spirit trails Rapture by more than half. Each lever alone is not enough: Rituals ×1.6 per Essence gives 1,310, 2 Essence per held Ritual 1,478, and Kyubi's Judgement giving back half 1,063.
- Holding and firing come out about even, so both stay real choices.
- Flesh trails both by far. Its Embryo piles up unspent (about 12 by turn 6), because little spends it.
- **Agreed for Spirit (owner, 27 Oct), now in the content:** Ritual damage per Essence doubled (Votive Candle 8 + 6 × Essence, Long Vigil 10 + 6 ×, Foxfire Rite 4 + 10 ×, Foxfire Wisp 6 ×), and Vigil and Foxfire give 2 Essence per held Ritual. Spirit then leads through turn 6 and Rapture overtakes after, as a snowball should.

**Flesh against the others (27 Oct, `npm run lab`, 100 seeds, Spirit as agreed).** Flesh deals 327 over turns 1–10; Rapture and Spirit deal about 2,250.

- Where Flesh's damage comes from, per fight: Strikes about 160, Thousand Cuts 47, Open the Wound 40, Poison ticks 39, Bleed ticks 24, Suture Cut 15. Rapture's end-of-turn volley alone deals about 1,470.
- Numbers alone can't close it. Each lever is a lab variant: Poison ×2 gives 359, Bleed ×2 378, Bleed never decaying 364, Open the Wound at 3 × Bleed 327. Tripling every Poison and Bleed, with Bleed never decaying and Open the Wound consuming all Embryo for Bleed × Embryo, gives 690. Swollen Pod applying 2 + Embryo Poison gives 504.
- Why: the pair has one damage spender (Open the Wound, 2 Embryo). Maelia's spenders buy charge, healing and Shield. About 12 Embryo sits unspent by turn 6. Only Swollen Pod, Suture Cut and Thorn-Spur Bloom apply damage over time, a few stacks each, so Poison is about 6 stacks by turn 10, while Rapture has about 13 Tentacles at 6 a hit by turn 6.
- Against three dummies Flesh rises to 526 (its Poison hits all), Spirit to about 3,500, and Rapture stays at about 2,260.
- The lab counts damage only. Maelia's healing and Shield don't show, so Flesh should trail by some margin. The owner sets how much.

**The owner's Flesh direction in the lab (27 Oct, 200 seeds).** Variants: `flesh-strikes` (Virelle's Strike consumes 1 Embryo to apply 6 Bleed, Maelia's Strike 1 for 4 Poison, Maelia's Defense 1 to heal 2% of max HP), `poison-4` and `bleed-3` (Swollen Pod's 2 Poison becomes 8, Suture Cut's 3 Bleed becomes 9, and so on), and `flesh-spenders` (Suture Cut and Swollen Pod consume 2 Embryo to apply their Bleed or Poison again).

| Flesh, turns 1–10 | One dummy | Three dummies |
|---|---:|---:|
| As now | 329 | 531 |
| Strike and Defense riders | 480 | |
| Poison ×4, Bleed ×3 | 536 | |
| Both | 699 | 1,150 |
| Both, and the flavour cards spend Embryo | 864 | 1,553 |
| The same, with Open the Wound at 3 × Bleed | 908 | 1,598 |
| Rapture, for comparison | 2,307 | 2,307 |
| Spirit (fire), for comparison | 2,225 | 3,416 |

With every change, Flesh reaches about 40% of Rapture against one enemy and about two-thirds against three. Embryo left unspent at turn 6 falls from 11.5 to 6.3.

**Combo Virelle (owner, 27 Oct), on top of the above; Maelia's Defense heal is now 4%.** Variant `virelle-combo`: her Strike deals 10% more for each Strike played earlier this turn (any member's; modelled in the Strike's formula), and consumes 1 Embryo to apply 6 Bleed and create a copy of itself that costs 0 and has Fleeting (to the Graveyard when played or at end of turn). The copy carries the same rider, so a turn can chain Strikes until the Embryo runs out. Each copy also charges her ultimate by 10, as any Strike does.

| Flesh | T1–4 | T1–6 | T1–10 | Turn 10 alone | Three dummies, T1–10 | Embryo at turn 6 |
|---|---:|---:|---:|---:|---:|---:|
| Owner's changes | 133 | 268 | 699 | 131 | 1,150 | 9.6 |
| The same with combo Virelle | 432 | 847 | 1,752 | 247 | 2,550 | 3.3 |
| The same, with the flavour cards spending too | 395 | 757 | 1,512 | 210 | 2,440 | 2.1 |
| Rapture | 308 | 720 | 2,307 | 516 | 2,307 | |
| Spirit (fire) | 356 | 864 | 2,225 | 330 | 3,416 | |

- Combo Virelle makes Flesh the fastest starter: it leads every Domain over turns 1–4 and matches them to turn 6. From turn 5 it levels off at about 200–250 a turn, because the chain is limited by Embryo, while Rapture keeps climbing.
- Against three dummies it beats Rapture over ten turns: Bleed and Thousand Cuts hit every enemy, and the chained Strikes fill her gauge fast (ultimates 485, against 136).
- The flavour cards spending Embryo now costs damage, because they take Embryo the chain would use. The combo is the better Embryo outlet.
- The lab player always continues the chain while a copy is its best damage card, so it never saves Embryo for Open the Wound. A player who does is trading chain damage for the detonation.

**In the game (owner, 27 Oct).** Combo Virelle, Maelia's Strike rider, Poison ×4 and Bleed ×3 are now the content, and the `flesh-strikes` and `virelle-combo` variants are gone. Maelia's Defense heal was dropped: an Embryo for a small heal, lost just by playing a Defense, is a poor trade. So are the flavour-card spenders. With the Embryo the Defense no longer takes, `npm run lab` gives Flesh 435 over turns 1–4, 1,779 over ten turns and 2,587 against three dummies. Any member's earlier Strikes count for the +10%, and copies charge her ultimate (owner).

## How the Domains should feel (owner)

- **Rapture snowballs.** Volleys start weak, but the count keeps growing across turns until it is overwhelming.
- **Flesh has two tracks:** set up and burst (build and spend), with damage over time filling the gaps and wearing enemies down every turn. Damage over time can snowball too, but slower than Tentacles.
- **Spirit builds Essence and holds cards.** Fire one early, at full cost, when racing the enemy, or hold it, play other cards and manage the costs. Card for card it out-damages the other Domains by a decent margin, especially once Essence scales.

## What these need in the engine

None of these branch on a character.
- **Ultimates that hit every enemy** (Thousand Cuts, Kyubi's Judgement): `damage` to all enemies, as Long Vigil already does. No ultimate needs a target yet. **Later (owner):** an ultimate can be aimed like a card, with the arrow from its actor and Esc to cancel.
- **A target's stacks** in formulas (Open the Wound reads the enemy's Bleed; `stacks` reads only the source's today).
- **A turn-long volley multiplier** (Dance of Bells, Isadora's P5): each volley fires again, choosing targets afresh.
- **Trigger filters and events:** by status (Bleed applied), by keyword (a Ritual played), a volley a card triggered, and an enemy's skipped or Faltered action.
- **Repeated hits** on `damage` (Thousand Cuts, Thorn Spur), so the text reads "5 times".
- **A rule against a status losing stacks** (Virelle's P5): a modifier on Bleed's stack loss while she is in the party. Re-adding a stack after the tick would count as applying Bleed and set off Opened Vein, so it's a modifier, not a trigger.
- **Dupe levels** pick a character's passive, card, stats and ultimate variants (M5.4); the other C5s (a second Tentacle attack, longer statuses) become triggers or modifiers.

## Art

Sprites and portraits through `npm run art` once the kits are content, from the looks in DESIGN.md, for the owner to pick. Gloomdrawn's Virelle and Kibane can stand in until then (Kibane without the dragon horns).

## Owner's answers (25 Oct)

1. The kits are right as directions, with these changes: Virelle's P5 stops all Bleed on enemies from losing stacks, whoever applied it. Isadora's double volleys, the end-of-turn attack included, are fine if built correctly, with each pass choosing targets by HP. Kibane's passive also gives 1 Essence per Ritual held at end of turn. Check that Spirit competes with Rapture's snowball, by simulation or by checking damage growth across turns.
2. Aiming an ultimate like a card can come later (the arrow from the actor, or the party, with Esc to cancel). Kibane's and Virelle's ultimates hit every enemy instead.
3. Keep the Bleed.
4. Stun: the intent is lost. An enemy that wants to retry handles it in its own intent cycle.
5. One rule for now; likely revised as characters gain features and stats.
