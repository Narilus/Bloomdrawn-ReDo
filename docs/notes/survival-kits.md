# Survival kits, round 1: healing (draft for owner review)

Status: **approved by the owner, 9 Dec**, Marguerite's revised passive included (answers folded in and listed at the end); being built. It's shaped like the banner kits (`docs/notes/banner-kits.md`) and follows the rules in DESIGN.md. Choices the owner hasn't made are marked "my call", and every number is a placeholder until the lab measures it. Names marked (w) are working names. Looks and art come after the kits are agreed.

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
