# Aranea, the Last Thread: Spirit Final Verdict kit

Status: **kit approved by the owner, 20 Dec, with Final Verdict checked immediately and Boss execution limited to the current HP bar, cleared by the Rouse-turn status cleanse.** Names marked (w) are working names; numbers are placeholders for the lab; the look direction is the approved concept draft, with final art picks still open. This kit adapts Arachne from Morimens into Bloomdrawn's Spirit Domain, keeping her Final Verdict and Pursuit loop and leaving Ultra Space, Ultra Rounds and their related systems behind. It needs new statuses and a few generic engine mechanics, listed under "What the engine needs"; nothing in the engine branches on Aranea's ID.

## At a glance

| | |
|---|---|
| **Character** | Aranea, the Last Thread (w) |
| **Rarity / Domain / Role** | SSR / Spirit / Hybrid |
| **Age** | 27 |
| **Base stats** | 50 HP / 12 Attack / 12 Defense |
| **Strike / Defense** | 1 Mana: deal 2.5 × Attack damage / gain 2.25 × Defense Shield; each charges her ultimate by 10 |
| **Core mechanics** | Final Verdict, Threads, Pursuit: Sever the Thread, Guiding Strand |
| **Signature** | Aranea's Spindle (w); SSR, main stat Attack (30, placeholder) |

Aranea is the shrine's weaver of fate: a poised, faintly amused woman who spins the threads of coming verdicts. Her Ritual writes Final Verdict onto her enemies; her Pursuits tighten the sentence; when the stacks match what life an enemy has left, the verdict is carried out at once.

## Research: Arachne in Morimens

Researched 20 Dec 2026 from [Kaiden.gg's Arachne page](https://www.kaiden.gg/morimens/characters/arachne/), [gacha.gg's Arachne page](https://www.gacha.gg/morimens/characters/arachne) and [mechanics keyword list](https://www.gacha.gg/morimens/mechanics), and [morimens.org's V2.7 guide](https://morimens.org/awakeners/arachne/). Community values differ by skill level and source; the design below adapts the mechanics rather than any one number.

- **Arachne** is a limited SSR Ultra Chorus (Assist) Awakener. Her talent, *Destined Threads*, rewrites the Ultra realm into *Singularity: Ultra*; that realm rewrite is Ultra-specific and is not ported.
- **Final Verdict** is a non-decaying execute mark. It deals no damage; when its stacks equal or exceed the target's HP, all Final Verdict is removed and the target is killed. Her stacks scale from Attack: *Eternal Weave* inflicts 600% ATK Final Verdict on all enemies, and *Infinite Threads* inflicts 2400% ATK Final Verdict on the lowest-HP enemy. Critical hits do not change Final Verdict.
- **Guiding Strings and Weaver.** *Eternal Weave* creates a 0-cost derived *Guiding Strings*. Playing it costs 2% max HP, gives 1 **Weaver** stack (max 3; 5 with Enlighten 3), and raises both its own HP cost and the Final Verdict Arachne deals by 10% for the battle. It is Fleeting; unplayed, it gives Arachne Aliemus. Weaver persists between battles.
- **Pursuit: Infinite Threads.** A follow-up, not a normal card play: it inflicts 2400% ATK Final Verdict on the lowest-HP enemy. It fires from two sources:
  - **Moira, As I Decree (Exalt):** temporary damage amplification, a large Defense Shield, and *Singularity Warp*: for the rest of the turn, whenever another Awakener plays a Command Card, Arachne spends 1 Weaver to perform Infinite Threads. Activating this normally requires her Exalt to follow an Annihilation pull from Ultra Space, or to be used during an Ultra Round.
  - **Dimensional Image: Arachne:** the first Strike and the first Defense she plays each turn perform Infinite Threads without spending Weaver.
- **Fate-Binding Web** gives a Defense Shield and makes the next *Eternal Weave* create two extra Guiding Strings, one in the draw pile and one in the discard pile. **Puppet Stage Unveiled** (Rouse) changes Annihilation to pull a chosen Ultra Space card and play it an extra time; its final upgrade adds pure damage equal to 50% of Final Verdict to all enemies and strengthens her next Exalt.
- **The loop:** play Eternal Weave to apply Final Verdict and create Guiding Strings; play the Strings, paying HP to gain Weaver and raise Final Verdict; turn on the Pursuit window; play allies' cards to fire large Final Verdict Pursuits at the lowest-HP enemy; let the stacks carry out the sentence. She is a setup-then-verdict character, not a steady attacker.
- **Ultra-specific, not ported:** Ultra Space, Ultra Rounds, Dimension Shuttle, Annihilation, Over-Exalt copies, Singularity Beacon/Prism, Stagnation, Aliemus, Keyflare, the realm rewrite and Rouse double-triggering of Ultra cards. No replacement turn type is invented.

## What carries over

| Morimens | Aranea in Bloomdrawn |
|---|---|
| Final Verdict: non-decaying execute mark; when stacks meet current HP, remove all Final Verdict and kill the target | **Final Verdict:** non-decaying, non-damaging status. Checked **immediately** whenever stacks or HP change: if stacks ≥ current HP, the enemy is executed at once. A normal enemy or a Boss's final bar dies; a Boss with another bar loses only that bar, then its Rouse cleanse removes Final Verdict. |
| Guiding Strings: 0 cost, Fleeting; lose 2% max HP, gain 1 Weaver (max 3/5); raises Final Verdict and Guiding Strings' HP cost; unplayed gives Aliemus | **Guiding Strand:** generated, 0 cost, Fleeting. Lose 2% of max HP, plus 0.2% for each Thread already held; gain 1 **Thread**, up to the cap (3; 5 at P5). No Aliemus equivalent; unplayed it simply leaves to the Graveyard. |
| Weaver stacks cap 3 (5 at E3); spent by Singularity Warp Pursuits | **Threads:** personal resource, 0 at combat start, cap 3 (5 at P5). Each Thread increases all Final Verdict Aranea deals by 10% (15% at P1). Spending a Thread lowers the bonus before that Pursuit's Final Verdict is set. |
| Eternal Weave: 1 cost, 600% ATK Final Verdict to all enemies, create 1 Guiding Strings | **Weave the Verdict:** 3-cost **Ritual**. Inflict Final Verdict equal to 300% of Attack on all enemies. Create a Guiding Strand in your hand. |
| Fate-Binding Web: 3 cost, 70% DEF Shield, other Awakeners gain Aliemus, next Eternal Weave creates 2 extra Guiding Strings | **Bind the Loom:** 2 cost. Gain 1.5 × Defense Shield. Draw 1 card. The next time you play Weave the Verdict this combat, create 2 extra Guiding Strands in your hand. |
| Pursuit: Infinite Threads: 2400% ATK Final Verdict on the lowest-HP enemy | **Pursuit: Sever the Thread:** unless stated otherwise, spend 1 Thread, then inflict Final Verdict equal to 600% of Attack on the living enemy with the lowest current HP (ties: earlier slot). Not a card play and cannot chain. |
| Moira, As I Decree / Singularity Warp: Exalt activates Pursuits on other Awakeners' Command Cards for the turn | **The Loom Closes:** 2 × Defense Shield, one immediate Pursuit, and for the rest of the turn another party member's card spends 1 Thread to trigger a Pursuit. Transcended, Pursuits cost no Threads that turn. |
| Puppet Stage / Rouse and Dimensional Image | **The Loom Is Set** (Transcend) gives two Guiding Strands and a free Pursuit on the first other-party card each turn. **Aranea's Spindle** (signature) gives free Pursuits on her first Strike and first Defense each turn. |
| 600% / 2400% ATK ratios | Start at **300% all enemies / 600% lowest-HP enemy**. At level 1, 2400% of 12 Attack is 288 stacks, which would execute every 160-HP normal enemy by itself. Numbers are placeholders for the lab. |

## New mechanics

### Final Verdict (enemy status)

- Stacking and additive; deals no damage, has no tick, and does not decay. Stacks stay on the enemy until it is executed or a status cleanse removes them.
- **Immediate check.** Whenever Final Verdict is applied to an enemy, whenever an enemy's HP changes (damage, status ticks, self-damage, heals), and whenever an enemy stops rousing, check non-rousing enemies with Final Verdict. If an enemy's stacks are equal to or greater than its **current** HP, execute it immediately.
- **Normal enemy, summoned enemy, or a Boss's final bar:** the enemy is defeated at once, its Final Verdict is removed, and the normal defeat and combat-end events follow.
- **Boss with another bar remaining:** execution defeats the current bar through the normal bar-break path: the next bar rises full and the Boss begins its Rouse (immune) turn. Final Verdict is **not** removed by the execution itself. It stays on the rousing Boss, no further check can execute it while it is rousing, and the Boss's Rouse-turn status cleanse (`clearStatuses`, already on every current Boss's Rouse intent) removes it on the immune turn. If a future Boss had no such cleanse, the check would run again when it stopped rousing.
- Rousing enemies can hold Final Verdict like any other status, but never execute from it while rousing.
- Final Verdict cannot crit, is not affected by Weak, Vulnerable or Shield, and is not damage: it triggers no on-damage effects. Its execution is credited to the source of the Final Verdict effect (Aranea, or the wielder of her Spindle) for defeat events.
- **Status cleanses apply:** Final Verdict is a normal enemy status for `clearStatuses` and similar effects; it is not exempt from the Boss Rouse cleanse.
- Because the check is immediate, a Pursuit, Weave, Measure the Thread, P4's all-enemy Final Verdict or even a Bleed, Poison or Sacrifice tick that brings HP to or below the stacks executes on the spot. Remaining hits or effects of the interrupted card carry on against whatever targets remain, or fizzle if none do.

### Threads (Aranea's resource)

- A personal resource, not a Domain resource and not shared with the party. It starts each combat at 0 and caps at **3** (5 with P5); it resets at combat start, not between turns.
- **Loom of Fate** (her passive): Aranea's Final Verdict is increased by **10%** for each Thread she has (15% at P1). This applies to every Final Verdict she inflicts: Weave the Verdict, Pursuits, Measure the Thread, and P4's all-enemy Final Verdict.
- Threads are gained only by playing Guiding Strands. They are spent only by Pursuits, unless an effect says "without spending a Thread"; when a Thread is spent, it is removed **before** the Pursuit's Final Verdict is calculated.
- If Aranea is not in the party (her signature equipped on someone else), there are no Threads and no Thread bonus.

### Pursuit: Sever the Thread

- **Cost:** unless an effect says "without spending a Thread", performing this Pursuit requires and spends 1 Thread. With no Thread, nothing happens.
- **Effect:** after spending the Thread, inflict Final Verdict equal to 600% of Aranea's Attack, increased by her Thread bonus at the remaining Thread count, on the living enemy with the lowest current HP (ties go to the earlier slot). If there is no living enemy, nothing happens and no Thread is spent.
- **Not a card play:** a Pursuit is a follow-up. It does not trigger "when a card is played" effects, does not trigger another Pursuit, and cannot be repeated by effects that repeat cards. It is not damage and cannot crit.
- **With another wielder:** if someone else wields Aranea's Spindle, its free Pursuits use that wielder's Attack and the signature's own Final Verdict bonus, with no Thread bonus; only Final Verdict Aranea deals gets her Thread multiplier.

### Guiding Strand (generated card)

- 0-cost, no target, **Fleeting**; it is not a Ritual and does not trigger Ritual payoffs.
- On play: lose 2% of party max HP, plus 0.2% for each Thread already held (2% at 0, 2.2% at 1, 2.4% at 2, 2.6% at 3, up to 3.0% at 5); then gain 1 Thread, up to the cap.
- The HP loss ignores Shield, is rounded down once, and counts as party HP loss for effects that watch it (such as Field Dressing and Field Satchel). It can defeat the party.
- At the Thread cap, playing it still costs HP and gains nothing; leaving it unplayed lets Fleeting send it to the Graveyard at end of turn. There is no Mana or card consolation for leaving it unplayed.

## The kit

| | Cost | Text |
|---|---|---|
| **Passive: Loom of Fate** (w) | — | Aranea's Final Verdict is increased by 10% for each Thread she has. Threads cap at 3. |
| **Strike** | 1 | Deal 2.5 × Attack damage. |
| **Defense** | 1 | Gain 2.25 × Defense Shield. |
| **A: Weave the Verdict** (w) (Ritual) | 3 | Inflict Final Verdict equal to 300% of Attack on all enemies. Create a Guiding Strand in your hand. |
| **B: Bind the Loom** (w) | 2 | Gain 1.5 × Defense Shield. Draw 1 card. The next time you play Weave the Verdict this combat, create 2 extra Guiding Strands in your hand. |
| **Generated: Guiding Strand** (w) | 0 | Lose 2% of max HP, plus 0.2% for each Thread you already have. Gain 1 Thread, up to the cap. Fleeting. |
| **Transcend: The Loom Is Set** (w) | 4 | Create 2 Guiding Strands in your hand. For the rest of this combat, the first time each turn another party member plays a card, perform Pursuit: Sever the Thread without spending a Thread. Transcend. |
| **Ultimate: The Loom Closes** (w) | — | Gain 2 × Defense Shield. Perform Pursuit: Sever the Thread. For the rest of this turn, whenever another party member plays a card, spend 1 Thread to perform Pursuit: Sever the Thread. |
| Transcended | — | Gain 2 × Defense Shield. Perform Pursuit: Sever the Thread. For the rest of this turn, whenever another party member plays a card, perform Pursuit: Sever the Thread. Your Pursuits do not spend Threads this turn. |
| Reward: **Measure the Thread** (w) | 1 | Inflict Final Verdict equal to 150% of Attack on an enemy. Draw 1 card. |
| Reward: **Cut the Thread** (w) | 1 | Perform Pursuit: Sever the Thread without spending a Thread. |

**Notes on the cards.**
- **The Loom Is Set** exhausts and charges her ultimate by 35, as every Transcend does. Its free Pursuit trigger and The Loom Closes's turn-long trigger can both fire on the same other-party card.
- **Bind the Loom** effects stack: two Binds played before the next Weave make it create 4 extra Guiding Strands, and all pending Binds are consumed by that Weave.
- **The Loom Closes** has no target choice: its immediate Pursuit takes the lowest-HP enemy. If Aranea has no Thread, the immediate Pursuit does not resolve; the window still opens, and she can gain Threads from Guiding Strands already in hand before another party member plays a card. In the Transcended form, all Pursuits that turn are free, including the immediate one, and Threads remain held for the Final Verdict bonus.
- **Guiding Strand** is the only card in the kit that costs HP; it is generated only by Weave the Verdict and The Loom Is Set.
- **Another party member plays a card** means a card whose owner is a party member other than Aranea (the existing `cardPlayed` event's source/owner). Aranea's own cards, her Pursuits, ultimates and end-of-turn effects do not trigger The Loom Closes or The Loom Is Set. Naftita's copies keep their original owner, so a copied Aranea card counts as Aranea's and does not trigger; a copied ally card counts as that ally's and does.

## Why these numbers

- **Base numbers at level 1 (12 Attack / 12 Defense).** Weave the Verdict applies 36 Final Verdict to every enemy with no Threads. A Pursuit applies 72 Final Verdict to the lowest-HP enemy before Threads: at 3 Threads it spends one and resolves at 2 Threads for 86 (72 × 1.2); the next at 1 Thread for 79; the next at 0 for 72. A free signature Pursuit at 3 Threads and +0 resolves for 112 (72 × 1.3 × 1.2). Bind the Loom gives 18 Shield.
- **Threads.** 10% per Thread is deliberately a held-resource bonus rather than a permanent counter. Spending Threads lowers the bonus, so order matters: free signature Pursuits first, then the Thread-spending burst. P1 raises it to 15% per Thread; P5 raises the cap from 3 to 5.
- **Guiding Strand.** Three Strands from a Weave prepared with Bind the Loom cost 6.6% of party max HP in total (2% + 2.2% + 2.4%) for 3 Threads. The rising cost makes every further refill after a burst slightly more expensive, without an unbounded counter.
- **Final Verdict ratios.** 300% / 600% are starting points, below Arachne's 600% / 2400% because Bloomdrawn's HP-to-Attack ratio is much lower: at level 1, 2400% of 12 Attack is 288 stacks, enough to execute every 160-HP normal enemy with one Pursuit. The lab tunes these ratios, not the structure.
- **The Loom Closes.** Base: 24 Shield, one Thread-spending Pursuit, and up to two more Thread-spending Pursuits from other party members' cards if Aranea starts at 3 Threads. Transcended, Threads are not spent that turn, so every other-party card can trigger a Pursuit at the full held-Thread bonus; that is the big spender turn.
- **The Loom Is Set** gives 2 Threads if both Strands are played (4.2% party max HP) and a persistent free Pursuit on the first other-party card each turn. It is the between-ultimates engine and parallels Arachne's extra Pursuit sources without needing an Ultra-style turn.

## Potential

- **P1:** Each Thread increases Aranea's Final Verdict by 15%, up from 10%.
- **P2:** shared stats (+10% HP, +3 Attack, +3 Defense).
- **P3:** Weave the Verdict costs 2 and inflicts 50% more Final Verdict (450% of Attack). It stays a Ritual, still creates a Guiding Strand, and still consumes any pending Bind the Loom.
- **P4:** The Loom Closes also inflicts Final Verdict equal to 150% of Attack on all enemies when fired, in both its base and Transcended forms. This resolves after its Shield and before its immediate Pursuit.
- **P5:** Threads cap at 5 instead of 3.

When built as dupes, P1's passive restates the cap of 3, and P5's passive restates P1's 15% per Thread together with the cap of 5, so P5 never drops P1's bonus. P4 supplies both the base and Transcended ultimate variants.

## Signature: Aranea's Spindle (w)

SSR, main stat Attack (30, placeholder).

- The first time each turn the wielder plays Strike, and the first time each turn she plays Defense, perform Pursuit: Sever the Thread without spending a Thread.
- Pursuits performed this way inflict 20% more Final Verdict (+0); 30% at +5. The bonus scales with the standard weapon power steps.
- If Aranea wields it, those free Pursuits use her Attack and her Thread bonus. If another party member wields it, those free Pursuits use that wielder's Attack and only the signature bonus; Aranea's Threads do not apply because she is not dealing that Final Verdict.
- The signature does not need or spend Threads. It parallels Arachne's Dimensional Image, where her basic Strike and Defense each perform Infinite Threads once a turn.

## Play pattern and worked examples

**The setup turn.** Bind the Loom (2 Mana), then Weave the Verdict (3 Mana, or 2 if held one turn as a Ritual). Weave applies 36 Final Verdict to all enemies and creates three Guiding Strands: one from Weave, two from Bind. Play the three Strands for no Mana and 6.6% of party max HP to reach 3 Threads. Because Weave resolved before the Threads were gained, that first 36 is not boosted; every Weave, Pursuit and Measure the Thread afterward gets +30%. Weave itself is a Ritual, so it Retains in hand and gets 1 cheaper at each cleanup, making the full setup easier on later turns and feeding Anthe, Kibane, Yue and Lian Ritual effects while held.

**The burst turn.** Use signature Strike and Defense first for two free Pursuits at the full Thread bonus. Then fire The Loom Closes for 24 Shield, an immediate Thread-spending Pursuit, and a turn-long window: each other party member's card spends 1 Thread to perform another Pursuit. With 3 Threads, the immediate Pursuit and the next two other-party cards spend them all (86, 79, 72 at level 1, in that order); a third other-party card finds no Thread. If The Loom Is Set is already active, the first other-party card that turn also fires its own free Pursuit, and the two triggers both resolve.

**The Transcended turn.** After The Loom Is Set and Transcending, The Loom Closes spends no Threads that turn. The immediate Pursuit and every other-party card each perform a free Pursuit at the full held-Thread bonus (+30% at 3 Threads; +45% with P1). Threads stay held for the bonus, and the window is limited only by how many cards the other three party members can play.

**Immediate execution.** A four-person party faces an ordinary enemy at 150 HP with 120 Final Verdict. A 30-damage Strike brings it to 120 HP, which is equal to its Final Verdict, so it is executed on the spot, before the rest of the turn continues. For a two-bar Boss on a fresh bar of 200 HP with 140 Final Verdict, a Pursuit that adds 70 (to 210) executes immediately: the current bar breaks, the next bar rises full, and the Boss begins its Rouse turn. The 210 Final Verdict stays on it but cannot execute while it is rousing; the Boss's Rouse-turn status cleanse removes it on the immune turn.

**Without the ultimate.** Weave the Verdict puts Final Verdict on every enemy each time it cycles, and the signature gives two free Pursuits every turn for one Strike and one Defense. The Loom Is Set adds a free Pursuit on the first other-party card each turn. She does not need to wait for The Loom Closes to close out a fight.

## Balance and lab notes

- **Boss pacing.** Boss execution now clears one bar per Rouse cycle, not the whole Boss. The lab should measure boss turns-to-kill and how many bars she clears per fight; if she clears bars too quickly, lower Weave/Pursuit ratios or the free-Pursuit sources first, not the execution rule.
- **Normal and elite fights.** Final Verdict is an execute, so Aranea will look very strong against ordinary enemies once the stacks reach their remaining HP. Watch average turns to win in normal and elite fights and whether she crowds out other Spirit damage dealers.
- **The lab's default player may undersell her.** She wants Bind the Loom before Weave, Weave held for its Ritual discount, Strands before the ultimate, free signature Pursuits before spending Threads, and the ultimate before other party members' cards. Measure with a sequence-aware player as well as the default survival-first player, and report both.
- **Thread and HP cost tuning.** Guiding Strand costs 2% rising to 2.6% at 3 Threads (3.0% at 5 with P5); a full three-Thread setup is 6.6% of party max HP. Watch average HP lost and whether low-heal Spirit teams can pay it.
- **Rouse cleanse reliance.** Every current Boss's Rouse intent already clears statuses. If a future Boss or phase lacks a cleanse, Final Verdict would remain on it after rousing and could execute once the check runs again; that is the intended fallback, not a special exception.
- **Numbers are placeholders.** Ratios, caps, HP costs, stack limits and percentages are starting points for the lab.

## What the engine needs

No character-name checks; these are generic statuses, resources and follow-ups.

- **`Final Verdict` status:** additive stacks, no tick, included in normal `clearStatuses`. Add one immediate execution check that runs after Final Verdict is applied or increased, after any enemy HP change (damage, `loseHp` status ticks, self-damage, heals), and when an enemy stops rousing. Skip rousing enemies. For each non-rousing enemy with stacks ≥ current HP:
  - if it has another Boss bar, take the normal bar-break path (current bar to 0, next bar full, rousing, `barBroken`), leaving Final Verdict in place and preventing any further check on it while rousing;
  - otherwise defeat it (`enemyDefeated`, remove its Final Verdict) and run the normal victory check.
  - Guard against re-entry during resolution; process multiple executed enemies in slot order. Do not run Final Verdict as damage or through the damage pipeline. Credit execution to the Final Verdict source.
- **Threads resource:** personal `threads` counter for Aranea, 0 at combat start, capped at 3 (5 with P5), shown on her HUD with the current Final Verdict bonus. `Loom of Fate` is the passive multiplier, using `resource('threads')` with 10% (P1: 15%) per Thread; the cap is a passive modifier.
- **Pursuit helper:** a reusable follow-up. By default it requires 1 Thread, spends it before calculating Final Verdict, and does nothing without one. It targets the living enemy with the lowest current HP (ties: earlier slot), inflicts `600% × Attack × Thread multiplier × any stated multiplier` as Final Verdict, and emits no `cardPlayed` event. It is not damage and cannot trigger itself or any card-played trigger. If a signature is held by a non-Aranea character, use the wielder's Attack and only the signature multiplier.
- **Card-played filters:** "another party member plays a card" tests the `cardPlayed` event's owner/source and excludes Aranea's own cards. Apply the same rule to the ultimate's turn window and The Loom Is Set's once-per-turn trigger; both can fire on the same card, and neither fires for Pursuits or ultimates. These triggers use normal (non-early) card-played timing: the triggering card's own effects resolve first, then the Pursuit resolves and may execute immediately.
- **Guiding Strand:** generated 0-cost Fleeting card. On play, `loseHp(add(percentOf(2, 'maxHp'), mul(percentOf(0.2, 'maxHp'), resource('threads'))), { target: 'party' })`, then gain 1 Thread up to the cap. The HP cost is computed from Threads held before the gain and counts as party HP loss. At the cap it gains nothing. Unplayed, Fleeting sends it to the Graveyard at cleanup with no extra effect.
- **Weave the Verdict and Bind the Loom:** Weave is a Ritual that applies `300% × Attack × Thread multiplier` Final Verdict to all enemies, creates 1 Guiding Strand plus 2 per pending Bind the Loom, then clears the pending count. P3 is a variant at cost 2 with a 450% base. Bind the Loom gives `1.5 × Defense Shield`, draws 1 and adds 2 to the pending count.
- **The Loom Is Set:** creates 2 Guiding Strands and installs a combat-long, once-per-turn trigger on the first other-owned `cardPlayed` that performs a free Pursuit. It stacks with The Loom Closes's turn window.
- **The Loom Closes:** base and Transcended forms, plus P4 variants. Resolution order: gain 2 × Defense Shield; (P4: apply `150% × Attack × Thread multiplier` Final Verdict to all enemies); perform a Pursuit; install the turn window. Base window: each other-owned `cardPlayed` spends 1 Thread to perform a Pursuit. Transcended: Pursuits cost no Threads for the rest of that turn (including the immediate one) and every other-owned `cardPlayed` triggers one. Remove the turn window at end of turn.
- **Aranea's Spindle:** weapon with two once-per-turn triggers on the wielder's first Strike and first Defense, each performing a free Pursuit with a `1 + 0.20 × p` Final Verdict multiplier (1.2 at +0, 1.3 at +5). If the wielder is Aranea, include her Thread multiplier; otherwise use the wielder's Attack only.
- **Previews and UI:** show each enemy's Final Verdict stacks; mark any non-rousing enemy whose stacks meet or exceed current HP as about to be executed; show Threads held and the current per-Thread bonus; preview Pursuit Final Verdict targets (lowest HP) and amounts. As always, previews come from the engine, not app code.
- **Tests the live project should add:** Final Verdict applies without damage and never decays; immediate execution on application; after direct damage, status ticks (Bleed, Poison, Sacrifice), self-damage and healing; mid-multi-hit and mid-AOE execution; execution not firing on-damage effects; normal enemy and final Boss bar die; intermediate Boss bar breaks with barBroken, next bar full, rousing, stacks retained and no execution while rousing, then Rouse `clearStatuses` clears Final Verdict; a future non-cleansing rousing enemy checks after rousing; Threads start at 0, cap 3/5, gain, spend-before-calculation, per-Thread bonus at P0/P1, signature bonus at +0/+5; Pursuits are not card plays, cannot chain, do nothing with no Thread when Thread-costed, and target the lowest-HP living enemy; The Loom Closes triggers only on other-owned cards, immediate Pursuit, Transcended free-Pursuit turn, P4 AOE order; The Loom Is Set once-per-turn trigger and stacking with the ultimate; signature Strike/Defense triggers once each per turn, for Aranea and for another wielder; Bind the Loom pending stacks and consumption, including the P3 variant; Guiding Strand HP cost at Thread counts 0–5, cap behavior, Fleeting cleanup; kit scenarios for every card, passive, reward, ultimate and Potential change.

## The look

- **Pitch:** 27. The shrine's enigmatic weaver of fate: a poised, alluring spider-woman who spins the threads of coming verdicts; calm, faintly amused and dangerous.
- **Face and hair:** warm olive skin, molten-gold eyes with dark lashes, full lips in a soft, knowing smile. Her very long straight ash-blonde hair fades to smoke lavender at the ends; it is half pinned up with an antique-gold spider hairpin and fine gold threads, with a loose side braid falling over one shoulder.
- **Figure:** tall, slender and long-legged, an hourglass with a full bust, narrow waist and shapely hips.
- **Clothing:** an off-shoulder fitted ash-grey bodice with gold web-filigree along the collar and waist, draped smoke-lavender off-shoulder sleeves and a wide antique-gold corset-belt with a spider clasp. A layered ash-grey and smoke-lavender skirt with gold web embroidery and a high slit reveals one long leg above dark strappy sandals with gold anklets. Gold arm bands and thread-wound bracelets; a short sheer ash-grey lace shroud pinned at the back of her hair trails behind her like a web.
- **Mythic parts, silhouette and pose:** four slender spider limbs of ash-grey chitin with antique-gold joints fan out from her back like a weaver's loom, pale-gold flames strung between their tips and her fingers as glowing threads. She stands with her weight on one hip, one hand lifting a golden drop spindle that trails a thread of pale-gold light, the other drawing a thread taut; small gold shears hang at her sash.
- **Colours:** ash grey, smoke lavender, antique gold, pale-gold light, warm olive skin, ash-blonde hair with lavender ends.
- **Bloom relationship:** Spirit-loose. Her threads are shrine silk and pale-gold fire; no flowers, vines or growths on her, and no extra Bloom growths beyond the shrine's light.
- **Never:** anything from the sea; glitter or crystal glow; flowers or vines on her; extra eyes on her face; a full spider body or animal head; a childlike silhouette (she is an adult woman of 27); legible lettering on her spindle, shears or sigils.

**Sprite brief (for `art/briefs/aranea.txt`):** Facing right: body and face turned toward the right edge of the image. A tall, slender, alluring young woman of 27, a shrine weaver of fate, with warm olive skin, molten-gold eyes with dark lashes and a calm, faintly amused smile. Her very long straight ash-blonde hair fades to smoke lavender at the ends; it is half pinned up with an antique-gold spider hairpin and fine gold threads, with a loose side braid falling over one shoulder. She wears an off-shoulder fitted ash-grey bodice with gold web-filigree along the collar and waist, draped smoke-lavender off-shoulder sleeves, and a wide antique-gold corset-belt with a spider clasp; a layered ash-grey and smoke-lavender skirt with gold web embroidery and a high slit over one leg, with dark strappy sandals and gold anklets; gold arm bands and thread-wound bracelets, and a short sheer ash-grey lace shroud pinned at the back of her hair, trailing behind her. Four slender spider limbs of ash-grey chitin with antique-gold joints fan out from her back like a weaver's loom, glowing pale-gold threads strung between their tips and her fingers. In one hand she holds a golden drop spindle trailing a thread of pale-gold light, and her other hand draws a thread taut; small gold shears hang at her sash. Ash grey, smoke lavender and antique gold palette with pale-gold light. Nothing from the sea, no flowers or vines, no extra eyes, no animal head.

**Signature icon brief (for `art/briefs/spindle.txt`, rewritten from the picked sprite with `--like`):** Aranea's Spindle, drawn alone as one object and nothing else: a golden drop spindle, whole, seen at a three-quarter angle, its round whorl shaped like a stylized spider with eight curled legs, the shaft wound with luminous ivory thread, and a loose pale-gold thread curling away from its pointed tip. No hand, no person, no web, no text.

**Card-art subjects (no playable character in any of them):**
- **Weave the Verdict:** a wooden weaver's shuttle crossing dark flagstones, trailing a wide web-patterned ribbon of ash-grey and smoke-lavender thread that fans out to wrap three small ivory candles, a soft pale-gold light running along each strand.
- **Bind the Loom:** a great wooden loom frame bound with thick smoke-lavender rope and gold thread, a half-woven ash-grey web stretched across its beams, two bright ivory thread spools hanging from its crossbar and a small pale-gold flame in a brass dish beneath it.
- **Guiding Strand:** a single glowing ivory thread curling upward from a small gold bobbin, its loose end burning with a soft pale-gold flame, against a deep plum and charcoal ground.
- **The Loom Is Set:** a tall antique-gold loom with four slender ash-grey spider limbs rising behind it like a frame, taut ivory threads strung between them in a great web, a small pale-gold flame glowing at its centre and two ivory spools resting at its foot.
- **The Loom Closes:** a great web of ivory and smoke-lavender threads stretched between four curved ash-grey spider limbs, drawn tight around a small golden spindle, its strands pale gold as a pair of gold shears closes on the central thread.
- **Measure the Thread:** a length of ivory thread pulled taut between two small gold pins on a dark wooden measuring board, with a tiny pair of gold shears and one loose blank parchment slip beside it.
- **Cut the Thread:** a pair of slender antique-gold shears snapping shut on a single taut ivory thread, the cut ends curling apart in soft pale-gold light, with a few loose thread ends drifting below.

## Build order for the live project

1. **Engine first, generic.** Add the Final Verdict status, the immediate execution check with Boss bar-break/Rouse handling, the Threads resource and cap, the Pursuit helper with lowest-HP targeting and optional Thread cost, the card-played filters for "another party member," Guiding Strand's HP cost and Fleeting cleanup, Bind the Loom's pending counter, The Loom Is Set's persistent trigger, The Loom Closes's turn window, and the signature's first-Strike/first-Defense triggers. None of these branches on Aranea's ID. Cover them with the rules tests listed above.
2. **Content second.** Add Aranea's character file (Hybrid 50 / 12 / 12), her Strike, Defense, Weave the Verdict, Bind the Loom, Guiding Strand, The Loom Is Set, The Loom Closes and both its Transcended and P4 forms, and Measure the Thread and Cut the Thread. Write kit scenarios for every card, passive, reward, ultimate and Potential change, and make the content validator accept Final Verdict and the Threads resource.
3. **Lab third.** Pure Spirit with and without her, 3:1 Spirit teams, mixed teams, and whole-run targets. Use both the default survival-first player and a sequence-aware player that Binds before Weave, holds Weave for its discount, plays Strands before the ultimate, uses signature Pursuits before spending Threads, and fires the ultimate before other party members' cards. Watch Boss bar clear rate, normal/elite turns to win, HP lost to Guiding Strand, and whether P5 or P1 is the dominant spike. Tune from the curves; every number here is a placeholder.
4. **Art after the kit is built and the owner signs off feel.** Generate the sprite with a Spirit Domain-mate as `--ref` (for example `anthe.png` or `yue.png`); the owner picks. Then rewrite the spindle icon brief from the picked sprite and generate with `--like`, do portraits with `--like`, and card art from the subjects above. Keep the age (27), the slender hourglass figure, the hair and colour details, the four spider limbs, and the spindle and shears continuous through every later asset.
5. **Join last.** Add Aranea to the roster and character banner pool, and Aranea's Spindle to the weapon pool, once the owner has signed off art and playtest feel.

## Approved direction and open items

- **Approved:** the Arachne-inspired Final Verdict and Pursuit kit for a new Spirit Hybrid, **Aranea, the Last Thread (w)**. Final Verdict is non-decaying and checked immediately whenever stacks or HP change; a normal enemy or final Boss bar dies, while an intermediate Boss bar is defeated through the normal bar-break and its Final Verdict is cleared by the Rouse-turn status cleanse on the immune turn. Threads, Guiding Strand, Weave the Verdict, Bind the Loom, The Loom Is Set, The Loom Closes and its free Transcended turn, Measure the Thread, Cut the Thread, P1–P5 and Aranea's Spindle are as listed. The look direction above is the approved concept lean (27, tall slender weaver with warm olive skin, ash-blonde to lavender hair, ash-grey and smoke-lavender dress, gold web filigree, four spider limbs, pale-gold threads, golden spindle and small shears); the owner still picks the final sprite and portraits.
- **Left to the lab and build:** all numbers; the final ratios for Weave and Pursuit; the Guiding Strand HP cost; whether P1, P3 or P5 is the dominant power spike; the working names; and the final art picks. No existing character changes.

## Sources

- [Kaiden.gg — Arachne Build Guide](https://www.kaiden.gg/morimens/characters/arachne/)
- [gacha.gg — Arachne skills and keywords](https://www.gacha.gg/morimens/characters/arachne)
- [gacha.gg — Morimens mechanics: realms, card types and keywords](https://www.gacha.gg/morimens/mechanics)
- [morimens.org — Arachne Build and Team Guide (V2.7)](https://morimens.org/awakeners/arachne/)
- [morimens.shop — Morimens Arachne Full Guide](https://www.morimens.shop/en/characters/morimens-arachne)
