# Flesh battery kit: review of the owner's draft

Status: **reviewed 14 Dec, waiting on the owner's answers.** The draft is the owner's own note (`flesh-battery-kit.md`, not committed). This note restates it in house terms, lists what I found, and asks what's open. Names in it are working names. Every number is the owner's, and a placeholder until the lab measures it. Suggestions are marked "suggestion"; nothing here is decided until he answers.

## Why she exists

Ultimates are hard to build today:
- The lab's player rarely fires an ultimate before turn 8 (`starter-kits.md`).
- Birthing Bloom fires about once in 25 fights.

DESIGN already names this role for Flesh: "Support characters add Embryo generation, card duplication and ultimate charge" (`DESIGN.md`, Flesh), and DECISIONS (19 Oct) foresaw "battery" characters as a team-building role. She would also be Flesh's fourth character, the first Domain with four, so a pure Flesh team becomes possible.

## The kit as drafted

His "Flavour 1/2" are Flavour A/B here, and his "Derived" card is a generated card. Card names are working names (suggestions, see Names).

| | Cost | Text |
|---|---|---|
| **Passive: First Fruits** | — | Whenever the party consumes Embryo, the party member with the lowest gauge charges 10. |
| **Strike** | 1 | Deal damage. Consume 1 Embryo: every party member charges 5. |
| **Defense** | 1 | Gain Shield. Consume 1 Embryo: every party member charges 5. |
| **Transcend: The Pollinating Hand** | ? | A party member you choose charges 35. Refill Mana to its maximum. Create a Ripe Date in your hand. Transcend. (She charges 35 as well, like every Transcend.) |
| **A: Winnowing** | 2 | Discard your hand, then draw that many cards. Consume 1 Embryo: create a Ripe Date in your hand. |
| **B: Offshoot** | 2 | Copy a card in your hand; the copy costs 1 less (at least 0). Consume 1 Embryo: create a Ripe Date in your hand. |
| Generated: **Ripe Date** | 0 | Gain 1 Mana. Consume 1 Embryo: draw a card. |
| **Ultimate: Second Harvest** | — | Choose a card in your deck other than a Transcend. Add a copy to your hand that costs 0. |
| Transcended | — | As above. Also, for the rest of this combat, gain 1 Mana at the start of each turn (it stacks). |
| **Signature weapon** | — | Each non-Strike card the wielder plays gains 1 Embryo before any of its consumes. +1 hand size (draw 1 more card each turn). |

- **Potential as drafted:**
  - P1: the ultimate adds 2 copies.
  - P2: the passive charges every party member 10.
  - P3 to P6 are blank.
- **Gaps:** "Expedition" is blank. Role: Ultimate battery, card duplication, support.

### Rules as the draft defines them

These are for building, not for card text:
- +x hand size means draw x more cards each turn.
- "Whenever the party consumes Embryo" counts each consume, not each Embryo.
- "Target character" means a party member.

## What I found

1. **An infinite loop at P0, once she has fired her ultimate.**
   - Second Harvest can add a free copy of Offshoot while the original is in hand.
   - The free copy copies the original (2 → 1). That copy copies the original again, and so on.
   - With the signature equipped, each Offshoot pays its own consume, so each loop creates a Ripe Date. The Ripe Date refunds the 1 Mana and pays its own consume to draw a card.
   - Each loop costs nothing and gives a card and two consumes (20 charge from First Fruits), forever.
   - P1's two free copies make it simpler: they copy each other at 0.
   - **Suggestion:** Offshoot can't copy an Offshoot. That alone closes the loop. "Copies cost at least 1" also works but weakens copying cheap cards. Your call.
2. **The signature makes every rider on her non-Strike cards unconditional.**
   - That is the draft's intent: Ripe Date "can always fire". It's also why the Strike is excluded, given Virelle's Strike chain.
   - **The concern:** Offshoot copying a Ripe Date costs 2 and nets 3 Ripe Dates (the copy, the created one and the original): +1 Mana, 3 cards drawn and 4 consumes (40 charge) for one card.
   - The lab should measure how many ultimates that buys before anyone sets numbers.
3. **The signature's form doesn't fit the weapon rules.**
   - Signatures have a main stat, the stat their effect reads (`weapons.md`); this one has none.
   - Reinforcement raises the effect by a tenth a step, up to ×1.5 at +5. That doesn't divide "1 Embryo" or "+1 hand size".
   - What should +1 to +5 improve, and which main stat should it have? A signature takes the stat its effect reads, and this effect reads none.
   - It also has two effects; every other signature has one. Is the hand size part of the effect or a second line?
4. **The passive needs its edge cases decided.**
   - (a) Ties for the lowest gauge: the leftmost, or all of the tied members?
   - (b) Are members with a full gauge skipped, so the charge isn't wasted? Suggestion: yes.
   - (c) Does she count herself? The draft reads yes.
   - (d) Today the engine reports a "consume all" of 0 Embryo as a consume. Suggestion: a consume of 0 never counts, for her or anyone else.
5. **Transcend's "target character" means aiming a card at an ally.** No card does that yet.
   - It needs a new card target and a way to drag onto a party member, which is a feel question.
   - The other option reuses the passive's rule (the lowest gauge gets the 35), with no new UI. Your call.
6. **Second Harvest's "choose a card" needs something the engine doesn't have: a choice in the middle of an effect.**
   - It needs a pending choice in state, a "choose" command, and a picker panel. It's the biggest piece of work here, and its feel is yours to sign off.
   - (a) Is "your deck" the draw pile, discard and hand, or the Graveyard too?
   - (b) Can she copy another character's card? Whose card is the copy: does a copied Strike charge its original owner, and spend from the shared pool?
   - (c) Do the copies last the combat, or are they Fleeting?
7. **Offshoot and Winnowing each have a smaller open point.**
   - Offshoot: is the copy's "1 less" taken from the card's current cost, including discounts?
   - Winnowing: does "that many" count Winnowing itself? The draft reads no, since it has left the hand.
   - Both need a new operation (copy a chosen card; discard the hand and draw).
8. **Strike and Defense riders.**
   - With the signature equipped, her Defense pays its own consume but her Strike doesn't, so her Strike spends Embryo that Maelia, Virelle and Ottilie want.
   - That may be the intended choice; I'm only noting it.
9. **Potential doesn't follow the house order,** which is P1 passive, P2 stats (the shared rule), P3 a Flavour card, P4 ultimate, P5 capstone. There is no P6.
   - **Suggestion:** your P2 (every member charges 10) becomes P1, and your P1 (two copies) becomes P4. Note that P4 makes issue 1's loop easier.
   - **Candidates for P3, for you to pick or replace:**
     - Winnowing's Ripe Date no longer needs Embryo;
     - or Offshoot's copy also loses Fleeting or Exhaust, if copies get one.
   - **Candidates for P5:**
     - when any party member fires her ultimate, gain 1 Embryo;
     - or Ripe Dates are kept at end of turn.
10. **Things the draft leaves blank:**
    - Transcend's cost (the band is 3–5).
    - Her Strike and Defense amounts.
    - Her level-1 stats. Suggestion: the Support line Maelia and Ottilie use (55 HP, 9 Attack, 15 Defense).
    - Her stat role: Support.
    - "Expedition": does it mean her two Reward cards, as the survival kits had?

## Look

The draft: horns, silver hair, silk dress or desert wear.

- **Horns** are on Spirit's list of mythic parts. Flesh is "almost always Embraced or Grafted."
  - **Suggestion:** make the horns part of the Bloom, so they read as Flesh: curled ram's horns of ribbed seed-pod husk grafted at her temples, with blush blossoms opening at their roots. The horns are then her Bloom mark, not a creature part.
- **Silver hair** is Ottilie's (ivory, rose and silver). Hair isn't one of the three anti-sameness features (silhouette, Bloom relationship, colour lead), but two silver-haired Flesh Supports would read alike on the roster.
  - **Suggestion:** keep the silver and give her a different colour lead, such as saffron and sand silk with rose. Or change the hair.
- **Silhouette hook** for pull appeal (Ottilie has her needle): the horns could carry it, hung with ripe seed pods like jewellery. Another option is a tall woven palm-frond fan held like a standard.
- **Anti-sameness check** (to fill in once the look is agreed):

| | Silhouette | Bloom | Colour lead |
|---|---|---|---|
| Maelia | Hood and staff | Embraced | Blush, ivory, brass |
| Virelle | Blossomed arm | Grafted | Rose, arterial red |
| Ottilie | Giant needle | Grafted | Ivory, rose, silver |
| New | Grafted horns? | Grafted? | Saffron, sand, rose? |

## Names

- **"Deity of Fertility":** no character so far is presented as a god. Spirit characters take parts from a creature of myth, and DESIGN mentions divinity only as a way to resist the Bloom. Is she a goddess in the lore, or someone the Bloom made into one? That affects the title.
- **Inanna** is a real goddess. DESIGN doesn't say whether real deities are allowed, so that's yours to decide.
- **Suggestions in the roster's style** (a given name, then a title). The date palm suits a desert fertility figure, and propagation by offshoots matches her card copying:
  - **Tamar, the Palm-Mother** (Tamar means date palm);
  - **Nisreen, the Seed-Bearer** (nisreen, a wild rose);
  - **Zahra, the Offshoot Queen** (zahra, a blossom);
  - Naftita, from your list, would also fit.
- **Card names above** follow the palm theme: First Fruits, Winnowing (discarding chaff), Offshoot (a palm's cloned shoot), Ripe Date, The Pollinating Hand (date palms are pollinated by hand), Second Harvest. These are suggestions; rename freely.

## What the engine needs

None of this branches on a character.

- **A "not these slots" filter** on card-played triggers, for "non-Strike" (`defs.ts`, `resolve.ts`). Today's filter only lists slots, and generated and reward cards have none.
- **A card-played trigger that resolves before the card's own effects,** for the signature's "before any consumes" (`combat.ts` `playCard`). Today such triggers resolve after.
- **A lowest-gauge recipient for `chargeUltimate`,** with the tie and full-gauge rules from issue 4.
- **No consume event for a consume of 0** (`ops/ifConsume.ts`).
- **Discard the hand and draw that many:** a new op. No discard op exists.
- **Refill Mana to its maximum:** a new op. The formulas can't read max Mana.
- **+1 Mana each turn for the rest of combat:**
  - a hidden counter, as the Field Satchel uses;
  - plus a turn-start trigger that gains that much Mana.
- **Copy a chosen card in hand at its cost −1:** extends `createCard`, which only creates a named card.
- **+1 hand size:** draw 1 when the hand is drawn, as an existing relic does (`relics/m2.ts`).
- **A choice in the middle of an effect** (issue 6): a pending choice, a "choose" command, a picker panel, and an ally target (issue 5) if you choose that. `ARCHITECTURE.md` lists a `choose` operation that was never built; it gets corrected.

## How it's measured

- The lab's damage curves already count ultimates fired (`lab:curves`).
- **Teams to measure:**
  - Flesh pairs with and without her;
  - a pure Flesh team;
  - her with one character from each other Domain.
- **Reported:**
  - ultimates fired per fight;
  - win rates against the targets;
  - the most cards played in one turn, the sign of a loop. The engine's chain cap only stops a loop within one card's resolution, not one made of separate plays.
- **Target:** how often should a team with a battery fire ultimates (for example, each member once per fight, or more)? That's yours to set.

## Questions for the owner

1. **The loop:** close it with "Offshoot can't copy an Offshoot", or "copies cost at least 1", or another way?
2. **The signature:** its main stat; what reinforcement improves from +1 to +5; and whether +1 hand size is part of the effect.
3. **The passive:** ties; skip full gauges; she counts herself; a consume of 0 doesn't count (issue 4).
4. **Transcend:** a chosen ally (new aiming), or the lowest gauge (no new UI)?
5. **Second Harvest:**
   - What counts as "your deck"?
   - Can she copy another character's card, and whose is the copy?
   - Do the copies last the combat or fade?
6. **Offshoot and Winnowing:** cost from the current cost? Winnowing doesn't count itself?
7. **Potential:** reorder as suggested? Your P3 and P5?
8. **The blanks:** Transcend's cost, Strike and Defense amounts, stats (Support line?), and what "Expedition" means.
9. **Look:** grafted seed-husk horns? Silver hair or a different colour lead? Which silhouette hook?
10. **Name and title:** is she a deity, and is Inanna (a real goddess) allowed? Your pick of names, and card names.
11. **Lab target:** how many ultimates per fight should a battery team reach?

## Owner's answers

(none yet)
