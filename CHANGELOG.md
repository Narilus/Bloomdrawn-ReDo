# Changelog

What changed for players in each release. Downloads are on the [Releases](https://github.com/Narilus/Bloomdrawn-ReDo/releases) page.

## 0.3.0 (24 December 2026)

A combat log, enemy inspection, more to find in the Labyrinth and new wares in the Profile Shop. Saves from 0.2.0 carry over.

### Combat
- **Combat log:** the **Log** button in a fight opens a record of everything that has happened, with All, Cards, Damage, Statuses & resources and Enemies filters. It starts closed; Escape closes it. A resumed fight's log starts with the next command.
- **Inspect an enemy:** click an enemy in a fight (its sprite or its plate) to read its description and its whole moveset, with the numbers it will hit for now. A Boss lists each of its HP bars, and each later phase under its name with its Rouse first. Close, Escape or a click outside closes it; the hand waits while you read.
- **Toll the House:** the Ringmaster's intent now shows the Mana debt it will add to your next turn.

### Labyrinth
- **Curses:** Events can now give you a Curse: Hollow Ache, Trembling Hand, Blood Bloom or Sapping Knot. A Curse harms the party whether you play it or leave it in hand, and leaves the deck only by a Camp's Purge or a Shop's card removal.
- **Camps** offer **Rest** (heal 30% of max HP), **Purge** (remove one Curse) or **Vigil** (every party member gains 25 ultimate charge).
- **Shops** now also sell a card removal once each, for 45 Obols: any card in your run deck except a Symptom.
- **Eight new relics:** Tallow Candle, Wandering Thread, Knotted Cord, Ashen Pin, Thorned Crown, Beaded Abacus, Red Thread and Overfilled Vial.
- **Four new Events:** The Gilded Wound, The Kind Nurse, The Hound's Collar and The Empty Shrine.

### Profile Shop
- **EXP and Materials tabs:** Ducats now buy Faint, Clear and Vivid Memories (40, 200 and 800 Ducats) and each Domain's ascension material (500), beside Character duplicates for Pollen.

### Characters
- **Card formulas:** select any card in a character's Kit on the Roster or banner Inspect page to open it enlarged with its base formula (for example `Deal 3 × Attack damage`), so you can see how it scales outside combat.
- **Clearer Potentials:** every Potential level now states exactly what it changes — Mana costs in Mana, heals as a share of max HP, damage as ratios of Attack or Defense, and the values before and after.

### Fixed
- **Card rewards:** a run offered only the starter four's cards and the four Domain generic cards, so the reward cards of the other fourteen characters never appeared. They are now offered.
- **Card text in a run:** Victory card offers and the run deck now show the healed or lost HP for the current party on cards like Anointing Oil, instead of a percent formula.
- **Card text outside combat:** Roster and Inspect cards now read `Heal 1% of max HP.` instead of `Heal 1% of the party's max HP.`
- **Options:** the Visual tab's explanations now sit apart from their option labels instead of running into them.
- **Potential labels:** the SSR Selector still showed the old `C` for Potential; it now reads `P`, as everywhere else.
- **Inventory:** the Bloom entry said milestones give pulls; it now names runs, ascensions, Trials and profile levels.

## 0.2.0 (23 December 2026)

Five new characters, a way to read a kit before you pull, and clearer previews in combat. Saves from 0.1.0 carry over.

### New characters
All five are SSRs on the character banner. That makes eighteen characters: five each in Rapture and Spirit, four each in Flesh and Unbound.

- **Faustina, the Candle-Keeper** (Rapture, Support) spends Tentacles, turning them into Shield and ultimate charge.
- **Lian, the Stele-Bearer** (Spirit) is the first Sentinel. Her damage grows with Defense, and every Ritual she plays gives Shield.
- **Beatrix, the Last Word** (Unbound, Attacker) marks enemies with Weak and Vulnerable, then hits marked enemies harder. You aim her ultimate at one enemy.
- **Sabina, the Offering Saint** (Rapture, Hybrid) turns damage into Sacrifice, which hits at the end of the turn, ignores Shield, then halves. Some of her power is paid for with the party's HP next turn.
- **Aranea, the Last Thread** (Spirit, Hybrid) inflicts Final Verdict, which executes an enemy as soon as it reaches that enemy's HP. A Boss loses its current HP bar instead. She holds Threads to strengthen it, or spends them on Pursuits, which seek the enemy with the lowest HP.

### New weapons
Each new character has a signature weapon on the weapon banner: Faustina's Sealed Door, Lian's Foundation Stele, Beatrix's Last Word, Sabina's Votive Heart and Aranea's Spindle.

### Banners
- **Inspect before you pull.** In the Focus menu, choose Inspect or right-click a tile to read a character's Attributes, Kit and Potential. On the weapon banner, it opens on the signature weapon.
- **Domain filters** narrow the Focus menu to one Domain.

### Combat
- **Aimed ultimates:** when an ultimate hits one enemy, choose it with ← and →, or click the enemy or its plate. The plate shows the damage it will take.
- **Threads** have a counter under the party's HP bar, which shows what a card will add or spend before you play it.
- **A crosshair** marks the enemy a Pursuit will seek. Ready a card or open an ultimate to see where its Pursuits will land and how much Final Verdict they bring.
- **☠ on an enemy's plate** means the card or ultimate you have ready will execute it.

### Fixed
- Status names of more than one word were shown as raw IDs: Isadora's "Dance-of-bells" is now "Dance Of Bells".
- With enough statuses on the party, the second row of badges ran under the Mana orb. It now stays clear.

## 0.1.0 (19 December 2026)

The first release: thirteen characters across four Domains, expeditions from Depth 1 to 50, Trials, banners, weapons and Potential, as portable builds for Windows and Linux.
