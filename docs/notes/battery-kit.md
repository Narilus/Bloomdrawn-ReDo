# Flesh battery kit

Status: **answered by the owner, 17 Dec; built and staged in `src/content/upcoming/` (17 Dec), waiting on art.** To play her before then, start the dev server with `VITE_UPCOMING=1 npm run dev` and open a test fight such as `/?enemies=enemy.training-dummy&party=naftita,maelia,virelle,ottilie&weapons=weapon.horn-of-plenty&gauges=100`.
- The draft and the answers are the owner's own notes (`flesh-battery-kit.md` and `flesh-battery-answers.md`, not committed). My review of 14 Dec is in git history.
- Names marked (w) are working names.
- Numbers are the owner's, or are marked "my draft" for him to approve. Every number is a placeholder until the lab measures it.

## Who she is

- **Why she exists:** an ultimate battery. Ultimates are hard to build today (the lab's player rarely fires one before turn 8).
- **What she is:** Flesh's fourth character, but not of the Bloom. She is pure and untouched by it: a genuine deity, or a gifted believer. Flesh summoned her, or the world's raw fertility drew her out.
- **Themes:** fertility, abundance and twinning. No grafting, no blood, and no plant names.
- **Look:**
  - **The owner's precedent:** Thais from Morimens. The images are in `.external/thais/` and are for inspiration only. They never go to the image generator.
  - **What to draw:** pure, unblemished tanned skin; long white hair; silk wrappings; ornate horns.
  - **Bloom relationship:** Untouched. The owner's visual guidance overrides DESIGN's leans (DECISIONS, 17 Dec).
- **Name:** open.
  - The owner's candidate: Naftita.
  - My suggestions, non-plant and fit for a deity: Amaret, Nahimet, Seliah.
  - Titles: the Twice-Given, the Bountiful, the Unblemished.
  - The working name is **Naftita, the Twice-Given (w)**.
- **Role and stats:** Support; the Support line (55 HP, 9 Attack, 15 Defense).

## The kit

Card names are (w), on her themes. Fleeting means that at end of turn the card goes to the Graveyard.

| | Cost | Text |
|---|---|---|
| **Passive: Bounty** (w) | — | Whenever the party consumes Embryo, the party member with the lowest gauge charges 10. |
| **Strike** | 1 | Deal 2.5 × Attack damage. Consume 1 Embryo: every party member charges 5. |
| **Defense** | 1 | Gain 2.25 × Defense Shield. Consume 1 Embryo: every party member charges 5. |
| **Transcend: Blessing of Plenty** (w) | 4 | Choose a party member: she charges 35. Refill Mana to its maximum. Create a Libation in your hand. Transcend. |
| **A: Renewal** (w) | 2 | Discard your hand, then draw that many cards. Consume 1 Embryo: create a Libation in your hand. |
| **B: Twinning** (w) | 2 | Copy another character's card in your hand. The copy costs 1 less (at least 0) and is Fleeting. Consume 1 Embryo: create a Libation in your hand. |
| Generated: **Libation** (w) | 0 | Fleeting. Gain 1 Mana. Consume 1 Embryo: draw a card. |
| **Ultimate: Abundance** (w) | — | Choose a card in your draw pile other than a Transcend. Add a copy of it to your hand. The copy costs 0 and is Fleeting. |
| Transcended | — | As above. Also, for the rest of this combat, gain 1 Mana at the start of each turn. This stacks. |
| Reward: **Anoint** (w, my draft) | 1 | Choose a party member: she charges 10. Gain 1 Embryo. |
| Reward: **Laden Table** (w, my draft) | 2 | Draw 2 cards. Consume 1 Embryo: gain 1 Mana. (Not a Libation: a Potential level can't change a reward card, so P5's Retained Libations couldn't reach it.) |

**Signature: Naftita's Horn of Plenty (w)** (SSR; main stat HP)
- The wielder's cards other than Strikes gain 1 Embryo when played, before any of their consumes.
- +1 hand size.
- Each Embryo consumed by the wielder charges the wielder 1 (+0) to 6 (+5).

**Potential:**
- P1: Bounty charges every party member 10 (in place of the lowest gauge).
- P2: stats (the shared rule).
- P3: copies made by Twinning are Retained and not Fleeting.
- P4: Abundance adds 2 copies.
- P5: Libations are Retained and not Fleeting.

## The rules behind it (owner, 17 Dec)

- **Twinning copies only another character's card.** That closes the loop where two free Twinnings copied each other.
- **Bounty's recipient:**
  - members with a full gauge are skipped;
  - she counts herself;
  - a tie for the lowest is broken at random.
- **A consume of 0 never counts, for anyone.** A "consume all" with none left still resolves its effect (Kyubi's Judgement still hits), but nothing triggers on it.
- **Abundance's "deck" is the draw pile only.** Copies keep their original owner: a copied Strike charges its owner's ultimate and spends from the shared pools.
- **Twinning's cost comes from the card's current cost,** discounts included.
- **Renewal counts itself** when it draws.
- **Choosing:**
  - Twinning and Abundance open a card picker.
  - If nothing can be picked, the picker opens empty and offers only Cancel.
  - Cancel undoes the whole play: the card goes back to hand, and the Mana, Embryo and charge are as they were.
- **Blessing of Plenty and Anoint aim at a party member,** as cards aim at enemies, in a blue that accepts only party members.
- **Signatures may carry several effects.** An effect that would break if multiplied (Embryo, hand size) doesn't scale. A signature may be tight to its owner if he approves; usually several characters should get something from it.

## What the engine needs

None of this branches on a character.

Done 17 Dec:
- **Card-played triggers:** a `notSlots` filter, and `early` triggers that resolve before the card's own effects.
- **`chargeUltimate`:** `lowest`, the lowest gauge that isn't full, with a tie broken on the seeded targeting stream.
- **`ifConsume`:** consuming none raises no consume event.
- **New operations:** `refillMana` and `discardHand`.

Content only:
- **+1 Mana a turn for the rest of combat:** a hidden counter and a turn-start grant.
- **+1 hand size:** draw 1 when the hand is drawn.

Next, the choices:
- **Copies:** copy a chosen card from the hand or the draw pile. The copy keeps its owner, takes its cost change from the current cost, and gains a keyword.
- **The choice is made before the play is sent.** The picker opens first, and the play or ultimate carries the picked card. Cancel sends nothing, so it undoes the play with nothing to roll back. This is simpler than pausing a play halfway, and the result is the same.
- **An ally target** for cards, with blue aiming, and a chosen-ally recipient for `chargeUltimate`.

## How it's measured (report only; no balance pass)

- The lab reports ultimates fired per fight, split by normal, elite and Boss fights.
- **The owner's aim:**
  - normal fights may not reliably fire one, since they end quickly;
  - elites should fire at least one;
  - Bosses a solid number.
- **But:** her kit is not fitted to a number. The results are given; no balance pass follows unless he asks.
- **Teams:** Flesh pairs and a pure Flesh team, with and without her.

### Results (17 Dec; `npm run lab:run -- --seeds 16 --depths 1,11,21,31,40,45,50 --battery`)

Whole runs, 16 boards a team a depth. Flesh's pair (Maelia, Virelle) with each other Domain's six as the fourth, with Ottilie or Naftita as the third, and the pure Flesh four. Gauges carry through a run. The lab player:
- fires a ready ultimate first and plays the Transcend early;
- picks the costliest card for a copy;
- aims ally cards at the lowest gauge.

**Ultimates fired per fight (normal / elite / Boss), range over the six teams and the depths:**

| Build | With Ottilie | With Naftita | Pure Flesh |
|---|---|---|---|
| Average (P0, no weapons) | 0.1–0.9 / 1.0–2.8 / 3.0–6.1 | 0.7–2.0 / 2.0–4.3 / 3.7–9.8 | 1.0–1.4 / 3.4–3.9 / 7.3–10.0 |
| Strong (P2, signatures +0) | 0.4–1.0 / 0.8–2.5 / 3.2–7.2 | 1.2–3.2 / 3.7–10.2 / 7.7–25.3 | 1.4–2.5 / 4.1–7.0 / 11.2–19.8 |

**Elite fights with at least one ultimate:**
- with Naftita, 80–100% (Average) and 95–100% (Strong);
- with Ottilie, 53–100% and 64–100%.

**Runs won and healing:**
- **Average:** her teams win about as often as Ottilie's with Agathe, Isadora and Hester. They win less with Anthe (31–88% against 44–88%), Kibane (63–75% against 50–88%) and Leonora (56–88% against 75–100%), all to Depth 40, and heal a third as much in fights (13–31% of max HP against 50–78%).
- **Strong:** every team wins every run to Depth 40. At Depth 50, her teams win 75–100% against Ottilie's 31–63%.
- **Pure Flesh:**
  - Average wins 88–100% to Depth 40, then 19% at 45;
  - Strong wins 100% at every depth.

**Against the aim:**
- Elites and Bosses are met.
- Normal fights fire about one ultimate each (Average), and one to three (Strong). That is more than "may not reliably fire". Even without her, Flesh teams fire 0.4–0.9 in a normal fight from gauges carried in.
