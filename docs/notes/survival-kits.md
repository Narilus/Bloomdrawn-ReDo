# Survival kits, round 1: healing (draft for owner review)

Status: **in the game, 13 Dec.** Approved by the owner, 9 Dec, Marguerite's revised passive included (answers folded in and listed at the end); built and measured 9 Dec, healing values kept as they are (owner, 11 Dec). Signature weapons drafted 11 Dec, rewritten by the owner 12 Dec and built; art briefs drafted 11 Dec for his review. It's shaped like the banner kits (`docs/notes/banner-kits.md`) and follows the rules in DESIGN.md. Choices the owner hasn't made are marked "my call", and every number is a placeholder until the lab measures it. Names marked (w) are working names. Looks and art come after the kits are agreed.

## The owner's brief (6 Dec)

- These kits bring healing.
- Healing slows incoming damage; it doesn't recover it all. Shielding and racing to kill the enemy first stay the main ways to survive, and healing is a supplement.
- High healing appears only where it makes sense, if at all.

## How much healing (the budget)

These are the numbers healing is measured against, from the game as it stands (level 1 and level 40 alike, since heals are a share of the party's max HP and enemy damage is fitted to the party's HP):

- **Shield:** a Defense card gives Shield of about 15% of party HP for 1 Mana (Maelia at level 1: 34 Shield on 210 HP; at level 40, 236 on 1,570).
- **HP lost per fight (targets):** normal fights 5–10%, elites 15–25% and Bosses 30–50%. That's about 3–4% a turn.
- **Healing that exists now:**
  - Camp, 30%;
  - Mend, 25% for 40 Obols;
  - the Event's 15%;
  - a Bloom node's 50/50 for ±10%;
  - in combat, only Maelia's Birthing Bloom, about 1.4% per Embryo consumed. Flesh + Spirit fires it about once in 25 fights, with about 3 Embryo.

**Proposed rules (to agree):**
1. **A heal card heals 1–2% of max HP per Mana.** That's a tenth of what Shield gives, so against a big shown attack Shield is always the better play. A heal's value is that it lasts: the HP stays across fights, and Shield doesn't.
2. **Drips heal 0.5–1% a turn.** These are passives that heal every turn while something holds: a Ritual held, Tentacles attacking, an enemy bleeding.
3. **Ultimates are the only big heals:** about 10% at P0 and at most about 15% once Transcended or with Potential. They fire about once every few fights. Any heal that scales with a resource has a stated maximum.
4. **Per fight,** a P0 healer played sensibly recovers about a quarter to a third of what the party loses. That's about 2% in a normal fight, 5–7% against an elite and 10–15% against a Boss. The gain shows up across a run, since parties wear down between fights.
5. **Heals never crit, never go past max HP, and always read the party's max HP** (the scaling guard rail already enforces this).
6. **Flesh's spender rule holds for healing:** a spender doesn't consume Embryo when its heal would heal nothing (at full HP).

## The four (owner, 9 Dec: four this round, one per Domain)

Each has some healing, done her Domain's way, so a healer fits any team. They're for the banner pool, like Virelle, Isadora, Kibane and Hester.

| Character (w) | Domain | Role (stat growth) | How she heals |
|---|---|---|---|
| Ottilie, the Graft-Nurse | Flesh | Support | Spends Embryo on mending, and heals from enemies' Bleed and Poison |
| Perpetua, the Anointer | Rapture | Hybrid | A small heal each turn her Tentacles attack, and heals when a volley kills |
| Yue, the Jade Hare | Spirit | Support | Heals for each Ritual held, and has a Ritual that heals more with Essence |
| Marguerite, the Expedition Medic | Unbound | Support | Mends a share of each turn's damage taken, patches up after a won fight, clears the party's Bleed and Poison, and heals more when the party is low |

Level-1 stats like the other Supports (Maelia: 55 HP, 9 Attack, 15 Defense); Perpetua like Agathe (50, 12, 12). Strike and Defense are the usual cards (1 Mana, damage or Shield from Attack or Defense, charging her ultimate by 10), and Transcend charges 35. No Sentinel this round: it's for a later release (owner, 9 Dec).

## Ottilie, the Graft-Nurse (w): Flesh, support

| | Cost | Text |
|---|---|---|
| **Passive: Transfusion** (combat) | — | At end of turn, heal 0.5% of max HP for each enemy with Bleed or Poison. |
| **A: Suture Silk** | 2 | Gain 2 Embryo. Gain 1.5 × Defense Shield. |
| **B: Graft** (spender) | 2 | Heal 1.5% of max HP. Consume 2 Embryo: heal 2.5% more. |
| **Transcend: Living Stitch** | 3 | Apply 1.5 × Attack Bleed to all enemies. Gain 2 Embryo. Transcend. |
| **Ultimate: Sewn Whole** | — | Heal 8% of max HP. Apply 1 × Attack Poison to all enemies. |
| Transcended | — | As above, healing 12%. |
| Reward: **Stitch** | 1 | Heal 1.5% of max HP. Draw 1 card. |
| Reward: **Leech Cut** | 1 | Deal 2 × Attack damage. If the enemy has Bleed, heal 1% of max HP. |

- Her drip comes from enemies carrying Flesh's damage over time: about 1–1.5% a turn against a normal pack with Maelia or Virelle, about 0.5% against a lone elite.
- Graft heals 4% when fed, for 2 Mana and 2 Embryo. That competes with Virelle's Strike chain and Maelia's Birthing Bloom for Embryo, so a Flesh party chooses between damage and mending. I avoided a heal rider on her Strike or Defense: you turned that down for Maelia (27 Oct) because losing an Embryo just by playing a basic card is a poor trade.
- Suture Silk is her builder. It also gives Shield, so a turn spent building Embryo isn't a turn spent unprotected.
- **Potential:**
  - P1: Transfusion heals 0.75% per enemy.
  - P3: Graft's consume heals 4% more (5.5% in all).
  - P4: Sewn Whole heals 4% more.
  - P5: any healing past max HP becomes Shield.

## Perpetua, the Anointer (w): Rapture, hybrid

| | Cost | Text |
|---|---|---|
| **Passive: Censer Smoke** (combat) | — | At end of turn, if the Tentacles attacked, heal 0.75% of max HP. |
| **A: Benediction** | 2 | Gain 2 Tentacles. Heal 1.5% of max HP. |
| **B: Last Rites** (spender) | 3 | Trigger a volley. Heal 1.5% of max HP for each enemy it defeats. |
| **Transcend: Chrism** | 4 | Gain 2 Tentacles. Trigger a volley. Transcend. |
| **Ultimate: Communion of the Flock** | — | Gain 2 Tentacles. Heal 1% of max HP for each Tentacle, at most 10%. |
| Transcended | — | As above, at most 15%, and trigger a volley. |
| Reward: **Anointing Oil** | 1 | Gain 1 Tentacle. Heal 1% of max HP. |
| Reward: **Rite of Passage** | 2 | Deal 2 × Attack damage. If it defeats the enemy, heal 2% of max HP. |

- Rapture's damage grows without limit, so her healing is a flat amount per turn or per kill. It never scales with the Tentacle count or the damage per hit; the ultimate is the only heal that counts Tentacles, and it has a maximum.
- The heals for defeating an enemy line up with racing to kill first: killing ends the threat and mends a little. They're limited by how many enemies a fight has, and fights with summoners give more.
- She builds Tentacles, like Agathe, so she works without her. With Agathe and Isadora she gives Rapture some staying power, though Rapture already wins too often.
- **Potential:**
  - P1: Censer Smoke heals 1%.
  - P3: Last Rites heals 2.5% per enemy defeated.
  - P4: Communion's maximum is 15% (20% Transcended).
  - P5: Censer Smoke also answers every volley a card triggers, at most once per card.

## Yue, the Jade Hare (w): Spirit, support

| | Cost | Text |
|---|---|---|
| **Passive: Elixir Patience** (combat) | — | At combat start, gain 2 Essence. At end of turn, for each Ritual in hand, gain 1 Essence and heal 0.5% of max HP. |
| **A: Rite of Mending** (Ritual) | 5 | Heal 2% of max HP, plus 0.2% for each Essence, at most 10%. |
| **B: Paper Ward** | 2 | Gain 2 × Defense Shield. Gain 1 Essence. |
| **Transcend: The Pestle Turns** | 4 | Gain 2 Essence. Create a Warding Talisman in your hand. Transcend. |
| Generated: **Warding Talisman** (Ritual) | 3 | Gain 1 × Defense Shield, plus 0.15 × Defense for each Essence. Exhausts. Lasts the combat. |
| **Ultimate: The Elixir Shared** | — | Heal 1% of max HP for every 3 Essence, at most 12%. Consumes nothing. |
| Transcended | — | As above, at most 16%. |
| Reward: **Incense Stick** | 1 | Gain 1 Essence. Heal 1% of max HP. |
| Reward: **Moon-Ground Salve** (Ritual) | 3 | Heal 1% of max HP, plus 0.1% for each Essence. Draw 1 card. |

- Holding is what Spirit asks for, and her drip pays for holding: a Spirit party holding 1–3 Rituals heals 0.5–1.5% a turn. Rite of Mending held to the turn it's needed is the "fire now or later" choice, applied to a heal.
- Rite of Mending heals 4% at 10 Essence, 6% at 20 and the 10% maximum at 40. That's a large heal, but only after a long Spirit fight, from a card that took up a hand slot for turns. That's where I think a large heal makes sense.
- Spirit has no Shield of its own, so Paper Ward and the Talisman give it some.
- **Starting Essence:** 2 from her own passive, like Anthe and Kibane (owner, 9 Dec).
- **Potential:**
  - P1: Elixir Patience heals 0.75% per Ritual.
  - P3: Rite of Mending heals 0.3% per Essence.
  - P4: the ultimate's maximum is 4% higher.
  - P5: Rite of Mending also gives Shield equal to the HP it heals.

## Marguerite, the Expedition Medic (w): Unbound, support

| | Cost | Text |
|---|---|---|
| **Passive: Field Dressing** (combat) | — | At the start of your turn, heal 20% of the HP the party lost since your last turn, at most 2% of max HP. When the party wins a fight, heal 2% of max HP. |
| **A: Triage** | 2 | Heal 1.5% of max HP. Remove all Bleed and Poison from the party. |
| **B: Tourniquet** | 2 | Gain 2 × Defense Shield. If the party is below half HP, heal 3% of max HP. |
| **Transcend: Field Hospital** | 3 | Heal 3% of max HP. Draw 2 cards. Transcend. |
| **Ultimate: Stretcher-Bearers** | — | Heal 10% of max HP. Remove all Bleed and Poison from the party. |
| Transcended | — | As above, and gain 3 × Defense Shield. |
| Reward: **Clean Bandage** | 1 | Heal 1.5% of max HP. Retain. |
| Reward: **Iodine** | 1 | Remove all Bleed and Poison from the party. Draw 1 card. |

- Unbound supports other engines. What she supports is time: she keeps slow engines alive long enough to pay off (Spirit's Rituals, Rapture's count, Flesh's damage over time).
- **Revised 9 Dec.** The first draft healed only after a won fight, so she gave nothing in Trials and little against a Boss (owner). Field Dressing now mends a share of each enemy phase's damage, Bleed and Poison ticks included, at the start of the next turn. That is "slowing incoming damage" in its plainest form: it works in every fight, grows with fight length, and gives nothing when Shield blocks everything, so it never replaces Shield. At the HP-lost targets (about 3–4% a turn after Shield) it heals about 0.7% a turn, up to 2% after a heavy turn: about 8% over a Trial or Boss fight. The smaller heal after a won fight (2%, so 12–20% a run) stays for attrition across a run.
- Clearing the party's Bleed and Poison answers the thirteen enemies that apply them, among them the Grafted Stag, the Hive Bear, the Pollinator, both Bosses of Depths 41–50 and the Grand Anatomist's Trial. The cleanse is two cards and an ultimate, so no enemy design is cancelled outright.
- Tourniquet's heal works only when the party is low, so it slows a losing fight more than a winning one.
- **Potential:**
  - P1: Field Dressing mends 30% of the HP lost, at most 3%.
  - P3: Triage costs 1.
  - P4: Stretcher-Bearers heals 14%.
  - P5: every heal the party receives is 20% larger, from any source.

## What these need in the engine

None of them branch on a character.
- **Formulas:**
  - "enemies with a status" (Transfusion);
  - "enemies this action defeated" (Last Rites, Rite of Passage);
  - a test on the party's HP share ("below half": Tourniquet).
- **Triggers:**
  - a passive on a won fight's end (Field Dressing). Combat end is recorded but no trigger hangs on it yet, and the healed HP must reach the run;
  - "HP the party lost since your last turn" as a formula, read at turn start (Field Dressing);
  - the end-of-turn volley having fired (Censer Smoke).
- **Heal value:** a modifier step for heals (Marguerite's P5).
- **Overheal:** healing past max HP to Shield (Ottilie's P5).
- **Spender rule:** a heal that would heal 0 doesn't count as resolving, so `ifConsume` keeps the Embryo.
- **Clearing statuses:** `clearStatuses` already exists; it needs a party target with a status filter.
- **Lab player:** it plays a heal only when the party is missing at least what the heal gives, and keeps the Shield-first rule. Otherwise it would play heal cards at full HP: today it plays a card that deals no damage before any damage card.

## How it's measured before you play it

1. Build each kit with scenario tests, as before.
2. Run `npm run lab:depth` and `lab:run` with each healer added to the seven teams. Report:
   - HP healed per fight by tier, against HP lost, to check the quarter-to-a-third rule;
   - run wins, especially for Flesh + Spirit and for the Average build at Depths 45–50, which you hoped these kits would bring closer;
   - that no team with two healers heals more than a normal fight's loss.
3. You get the tables, then play sessions.

## Lab results (9 Dec)

Each healer was measured in place of a teammate in every one of the seven teams that has that teammate: Ottilie for Maelia, Perpetua for Agathe, Yue for Anthe and Marguerite for Hester. The commands were `npm run lab:run -- --seeds 16 --swap ottilie=maelia` and `npm run lab:depth -- --only encounters --depths 20,40 --swap ottilie=maelia --teams Ottilie`, and the same for the others. The lab player now keeps a play that only heals until the party is missing at least what it heals, and the baseline was measured again with that player. Expect noise of about ±12 points in a team's cell and about ±6 on a four-depth average.

**Single fights, Average build, from full HP: the share of the damage taken that was healed.** The target is a quarter to a third.

| Healer | Normal | Elite | Boss |
|---|---:|---:|---:|
| Ottilie | 3–12% | 12–14% | 23–24% |
| Perpetua | 3–7% | 9–10% | 19–34% |
| Yue | 19–22% | 18–20% | 28–44% |
| Marguerite | 40–42% | 22–24% | 41–43% |

- Ottilie and Perpetua are under the budget in elite fights.
- Marguerite is over it in normal fights and Boss fights. Her heal after a won fight (2%) undoes about half of what a normal fight costs, and Field Dressing works every turn of a long Boss fight.
- Yue is about on target, a little over against Bosses.

**Whole runs, Average build, at Depths 10–40: share of runs won, and HP healed in a run's fights.** The baseline is the same team without the swap. Average's target is 60–80% of runs won.

| Team | Won | Healed per run |
|---|---|---|
| Starters, Ottilie for Maelia | 69% → 92% | 22% → 55% |
| Flesh + Unbound, Ottilie | 86% → 94% | 19% → 47% |
| Rapture + Flesh, Ottilie | 94% → 100% | 12% → 25% |
| Flesh + Spirit, Ottilie | 70% → 88% | 10% → 26% |
| Starters, Perpetua for Agathe | 69% → 61% | 22% → 64% |
| Rapture + Unbound, Perpetua | 97% → 98% | 0% → 26% |
| Rapture + Flesh, Perpetua | 94% → 96% | 12% → 30% |
| Spirit + Rapture, Perpetua | 77% → 84% | 0% → 16% |
| Starters, Yue for Anthe | 69% → 83% | 22% → 57% |
| Spirit + Unbound, Yue | 80% → 92% | 0% → 44% |
| Spirit + Rapture, Yue | 77% → 91% | 0% → 22% |
| Flesh + Spirit, Yue | 70% → 92% | 10% → 36% |
| Flesh + Unbound, Marguerite for Hester | 86% → 100% | 19% → 62% |
| Rapture + Unbound, Marguerite | 97% → 100% | 0% → 38% |
| Spirit + Unbound, Marguerite | 80% → 96% | 0% → 48% |

- **Flesh + Spirit**, which you accepted at 56–60% until these kits, rises to 88% with Ottilie and 92% with Yue.
- **Every healer except Perpetua** lifts her teams by 8–23 points. Most of those teams then win more than the 60–80% target. Perpetua costs the starter team damage: without Agathe, Rapture loses its first Tentacle and its builder.
- **Depths 45–50 hardly move for the Average build**, except Flesh + Unbound with Marguerite at Depth 45 (0% → 38%). The Average build loses there to normal fights and elites it can't kill in time, not to wear across the run. Healing doesn't win a damage race, which is what you asked of it.
- **The Strong build does worse with a healer at Depths 45–50** (Depth 50 often falls by 10–40 points). That can't be read yet: Strong fields signature weapons, and the healers have none, so the swap also takes away a weapon.
- **Two healers in a team** heal 45–88% of max HP over a run (6–7 fights). The starter team with three heals 174% but wins only 78%.

## Looks (draft, 9 Dec, for the owner)

Written as briefs an artist can draw, following DESIGN.md's Domain looks and the anti-sameness rule (within a Domain, no two characters share all three of main silhouette feature, Bloom relationship and colour lead). Art comes from `npm run art` once you approve these: a battle sprite, a portrait from it, and card art for each card, for you to pick.

| | Bloom | Main silhouette feature | Colour lead | Alongside |
|---|---|---|---|---|
| Ottilie | Grafted | A giant curved suture needle carried like a scythe | Ivory, rose, silver | Maelia: Embraced, hood and staff, blush and brass. Virelle: Grafted, blossomed arm, arterial red and black |
| Perpetua | Embraced | Very long silver-grey hair; a chalice with tentacles rising from its oil (in hand, or atop a tall staff) | Candle-wax ivory, green-gold, violet | Agathe: violet robes and censer, tentacles round her arm. Isadora: dancer's veil, ribbon tentacles from her back |
| Yue | Embraced: flowers and vines in her robes (owner approved, 12 Dec) | Long upright hare ears | Ash grey, jade green, gold leaf | Anthe: lion ears and wings. Kibane: fox ears and nine tails |
| Marguerite | Untouched | Folded stretcher poles across her back | Field khaki, slate blue, iodine amber | Leonora: pocketed coat, oxblood and brass. Hester: wide hat and net, moss and iron |

- **Ottilie** (redrawn 12 Dec: the owner found the first draft plain, like an NPC, and asked for a character players want to pull). Early 20s; slender, gentle, sleepy-eyed and quietly devoted: she sews the wounded whole with living thread grown from her own body, and has sewn herself back together more than once.
  - **The hook:** a giant curved silver suture needle, taller than she is, carried over her shoulder like a scythe. Its pink sinew thread loops around her and back to her left wrist, where it spools out of an open blush blossom in her skin.
  - **The Bloom:** a neat line of black stitches across the bridge of her nose and down her left cheek to her collar, a tiny blush blossom growing from each knot.
  - **Costume:** an elegant ivory nurse's dress with a high collar and puffed shoulders; a long white apron with rose cross-stitch at the hem; a short ivory capelet with a silver bud clasp; a tall folded nurse's cap with a rose blossom; fingerless white gloves with a silver thimble on each finger.
  - **Hair and eyes:** long silver-white hair with rose-pink ends in two low braids tied with her thread; rose-red eyes.
  - **Her signature weapon follows the look:** the giant needle, Ottilie's Sinew Needle (owner, 12 Dec; brief `sinew-needle`).
- **Perpetua** (redrawn twice, 12 Dec: tentacles from her back holding a basin didn't work, and a crown of lit candles looked absurd; the owner liked the style, her long grey hair and her face). 30s; serene and beautiful, very long silver-grey hair. A fitted candle-wax ivory gown, a long green-gold embroidered stole and a violet underskirt; gold rings, fingertips glossy with oil. Three flesh-pink tentacles tipped with ivory petals rise like smoke from a brass chalice of oil. Three directions to choose from: **a** a floor-length sheer veil under a thin gold circlet, chalice in her hands (options 07–08); **b** the chalice on top of a tall gold staff, her other hand raised in blessing (09–10), which would make the staff her signature weapon; **c** bare-headed, her hair woven with gold chains and pearls, chalice in her hands (11–12). Each option's prompt is saved beside it; her brief becomes the chosen one.
- **Yue.** 20s; slight and quick. Long upright white hare ears and a short white tail. Layered pale robes in ash grey with a jade-green sash. She carries a jade mortar against her hip and a long pale-wood pestle like a staff. Paper medicine packets tied with red cord hang from her sash, and gold-leaf talismans are tucked in her sleeve. No marks of the Bloom.
- **Marguerite.** 30s; brisk, with round wire spectacles and a short dark bob. A khaki canvas field coat over a slate-blue skirt. A white armband carries a hand-stitched black sprig of yarrow. Leather bandoliers hold brass-capped glass vials of amber iodine. A medic's satchel spills rolled bandages, and two folded stretcher poles are strapped across her back. No marks of the Bloom.

## Signature weapons (owner, 12 Dec; built)

The owner's point (11 Dec): a healer takes the place of a damage dealer, so she needs a reason to be brought. I drafted four on 11 Dec; the owner rewrote three of them on 12 Dec, and these are his. Like the first eight, each names a mechanic, not a card. Main stats are the SSR placeholders (+30%), each following the stat its effect reads (my call).

| Weapon | Main stat | Effect at +0 (at +5) |
|---|---|---|
| **Ottilie's Sinew Needle** | HP | Each time the wielder heals the party, all enemies gain Bleed equal to 50% of the HP healed (75%; 10% until 13 Dec) |
| **Perpetua's Chalice-Staff** | HP | For each Tentacle the party gains, heal 1% of max HP (1.5%) |
| **Yue's Jade Pestle** | Attack | The first time each turn the wielder heals the party, all enemies take damage equal to 5% of the wielder's Attack for each Essence, up to 20 Essence (7.5%) |
| **Marguerite's Field Satchel** | Defense | When the party's HP falls below half, at the start of the next turn gain 1 Mana, and the party gains Shield equal to 50% of the wielder's Defense (75%; the Mana stays 1) |

How I read them (my calls, to confirm):
- **"Heals" means it restores at least 1 HP.** A heal at full HP raises no `healed` event any more, so these never fire for free.
- **The HP healed** is what was restored, not what the heal would have given past max HP.
- **Perpetua's** heals once for each Tentacle: Benediction's 2 Tentacles heal 2%. Tentacles any member gains count.
- **Marguerite's** fires the moment the party falls below half, from whatever damage: an enemy's hit, Bleed, or a card's HP cost on the party's own turn, which the owner allows as a tactical choice (12 Dec). Damage Shield absorbed doesn't count. The next turn pays out once, however many times the party fell. It can fire again after the party is healed back to half or more.
- **The validator** requires Bleed in party content to read a stat or a share of max HP. Inside a trigger on `healed`, the HP healed now counts as a share of max HP (`src/content/validate.ts`), so Ottilie's passes. On any other event a bare amount still fails.

**Lab, 12 Dec (Strong build, 16 runs a cell, about ±12 points a cell):** with her signature, a healer no longer costs the Strong build its Depth 45–50 results, except Yue. The Average build wields no weapons, so its results are unchanged.

| Healer, in place of | Depth 50 won: without the swap → healer with no weapon → with her signature |
|---|---|
| Ottilie, for Maelia | 31–69% → 13–44% → 19–63% |
| Perpetua, for Agathe | 44–69% → 19–31% → 44–75% |
| Yue, for Anthe | 38–50% → 6–31% → 6–25% |
| Marguerite, for Hester | 31–69% → 25–69% → 31–75% |

- Depth 45 matches or beats the baseline with every healer's signature except Yue's (Spirit + Unbound 88% → 69%; Flesh + Spirit 75% → 69%).
- **Yue lags because she replaces Anthe,** whose Vigil Lamp strengthens every Ritual held. The Jade Pestle hits for at most the wielder's Attack, once a turn.
- Teams with two healers and their signatures: Flesh + Unbound (Ottilie, Marguerite) wins 75% at Depth 50, against 31% without the swap.

**Lab, 12 Dec, 3:1 teams (owner: a healer is measured beside her Domain, not in place of one of it).** `npm run lab:run -- --seeds 16 --trios all`: each Domain's two and its healer, with each of the six other characters as the fourth; averaged over those six teams. A 3:1 team without a healer can't exist until each Domain has a third character, so the comparison is that Domain's 2+2 pairings (9 Dec baseline). Strong wields signatures, the healers' included. The Field Satchel counts a fall on the party's own turn.

| Domain ×3 | Average, Depths 10–40 | Average, Depth 45 | Strong, Depth 45 | Strong, Depth 50 | HP healed a run (Average) |
|---|---|---|---|---|---|
| Flesh (Ottilie) | 94% (2+2: 84%) | 8% (6%) | 93% (77%) | 46% (46%) | 57% (14%) |
| Rapture (Perpetua) | 95% (89%) | 21% (23%) | 99% (90%) | 79% (61%) | 21% (4%) |
| Spirit (Yue) | 91% (76%) | 10% (6%) | 100% (81%) | 55% (44%) | 40% (3%) |
| Unbound (Marguerite) | 91% (88%) | 17% (23%) | 75% (86%) | 25% (50%) | 78% (6%) |

- **Yue, beside Anthe and Kibane rather than in Anthe's place, is no longer behind.** Spirit's 3:1 teams win 100% at Depth 45 and 55% at 50 for Strong, against 81% and 44% for its pairings.
- **Unbound ×3 is the exception:** Leonora, Hester and Marguerite are all support and control, and Strong falls at Depths 45–50 (Depth 50: 25% against 50%). Unbound ×3 + Anthe is the weakest team for Average (72% at Depths 10–40); with Agathe or Isadora it wins 100%.
- **Average at Depths 45–50 hardly moves** with any healer (0–21%), as on 9 Dec: kept to watch (owner, 11 Dec).
- Every Domain's 3:1 teams win more than 60–80% of Average runs at Depths 10–40 (86–100% by team).

## Art briefs (draft, 11 Dec, for the owner)

From the looks above, written to `art/briefs/` in the usual form:
- **Battle sprites:** `ottilie`, `perpetua`, `yue`, `marguerite`.
- **Weapon icons:** `sinew-needle` (Ottilie's, redrawn 12 Dec; was `suture-chatelaine`), `chalice-staff` (was `chrism-flask`), `jade-pestle`, `field-satchel`.
- **Card art:** `card-<character>-<card>` for every card except Strike and Defense (Domain pictures): 5 each, 6 for Yue (her Warding Talisman).
- **Style:** every sprite must match the existing characters' HD pixel art (owner, 12 Dec): Perpetua and Marguerite were regenerated with an existing sprite attached as a style reference (`--ref`: Agathe's, Leonora's). Marguerite's brief rules out a red cross, a protected emblem.
- **Picked (12 Dec):** Yue 02, Ottilie 01, Marguerite 08, Perpetua 09 (the chalice-staff).
- **Portraits and weapon icons generated (12 Dec):** portrait briefs written from the picked sprites; four options each, faces sheets in `art/cut/portrait-<name>-faces.png`. Weapon icons, two each: `sinew-needle`, `chalice-staff` (drawn from Perpetua's sprite in place of the Chrism Flask; the owner made it her signature, 13 Dec), `jade-pestle`, `field-satchel`.
- **Portraits picked (13 Dec):** Ottilie 04, Perpetua 02, Yue 04, Marguerite 01. The owner chose them by continuity with the sprites: Ottilie's neck stitch runs on onto her collar (only 02 and 04 have it), and Marguerite needs three chest vials and the sprite's collar button, belt button and shoulder buckle counts (only 01). Every option is now checked against the sprite before it is shown.
- **Weapon icons redrawn (13 Dec):** the first two of each failed continuity with the sprites: the needle had a blossom and thimble, the staff had ivory lilies and wax drips, the pestle had a red cord and paper tags, and the satchel was khaki canvas. The briefs were written before the sprites existed. They are rewritten from the sprites, and the new icons are generated with the sprite attached (`--like`).
- **Weapon icons picked (13 Dec):** Sinew Needle 04, Chalice-Staff 03, Jade Pestle 05 (the vine climbs the whole staff, as on the sprite), Field Satchel 04. Perpetua's signature is renamed Perpetua's Chalice-Staff (`weapon.chalice-staff`).
- **Card art (13 Dec):** the briefs were rewritten from the sprites, so the props match them: Ottilie's plain silver needle and rose-red cross-stitches, Perpetua's all-gold chalice and lily-tipped tentacles, Yue's jade mortar and jade-headed pestle, Marguerite's brown leather and brass buckles. Two options each, and a second round where the first round failed: gold filigree on Ottilie's needle (Graft, Leech Cut, Suture Silk), a green or violet chalice (Anointing Oil, Chrism), and a tentacle with suckers on The Pestle Turns. The builder picks; the owner flags misses (owner, 28 Nov). Sheet: `art/cut/healer-cards.png`.
- **Joined the game (13 Dec):** the kits moved from `src/content/upcoming/` into `characters/` and their signatures into `weapons/signatures.ts`; the four are in the character banner pool, and their signatures in the weapon pool.
- **Portraits:** written after you pick each sprite, since a portrait copies the sprite's face and costume exactly (`--like`).

Yue's mythic source is the jade hare of Chinese myth, who pounds the elixir of life in a mortar. As DESIGN asks for Spirit, she is human first, with only the hare's ears and tail.

## Questions for the owner (asked 6 Dec)

1. Is the budget right: heal cards at 1–2% per Mana, drips at 0.5–1% a turn, ultimates about 10–15%, and a healer recovering a quarter to a third of what the party loses in a fight?
2. Four characters, one per Domain, all with healing? Or fewer this round?
3. Roles: three Supports and one Hybrid. Should one of them be the first Sentinel instead, or do we keep Sentinel for a Shield round?
4. Marguerite's Field Dressing heals after each won fight, outside any fight's race. Is that the kind of healing you want, or should all healing happen in combat?
5. Yue gets no starting Essence. Agreed?
6. Clearing the party's Bleed and Poison: in this round, or kept for later?
7. The working names and the healing approaches: any to change before I build?

## Owner's answers (9 Dec)

1. Try the budget.
2. Four kits are enough for this round.
3. Sentinel can be a later release.
4. Marguerite's kit needs revisiting, especially as she gave nothing in Trials (revised above, for his OK).
5. Yue starts each combat with 2 Essence.
6. Clearing the party's Bleed and Poison comes this round.
7. The only concern is Marguerite, though she may be useful outside Trials and Boss fights.
