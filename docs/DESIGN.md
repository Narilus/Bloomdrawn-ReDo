# Bloomdrawn — Design Document v0.1

18 Oct 2026 · Project owner · Canonical copy: this file in the repository

## Overview

Bloomdrawn is a party-driven roguelike deckbuilder with a full RPG gacha layer and no monetisation. You collect characters, field a team of four, and their cards become one shared deck for expeditions into the Bloom's territory.

A flower of flesh came from space and opened on the planet. It grows into living things and remakes them: ornate petals on meat, vine and tendril. Each run is an expedition into the region it has taken. The longer you stay, the further it blooms.

Primary reference: **Morimens** (party deckbuilding, Domains, stats and builds). Secondary: **Slay the Spire** (card and intent readability) and **Annihilation** (the Bloom as the Shimmer, life rewritten into beautiful hybrids).

### Pillars

1. **The party is the deck.** Four characters each bring five cards, a passive and an ultimate. Composition changes the deck, the resource engines and the run plan.
2. **Ethical collection.** Every pull is earned in play. Odds, pity and history are always at hand. No money, no stamina, no walls.
3. **RPG growth.** Levels, ascension, dupes and weapons make your team stronger. Hard content becomes comfortable, and deeper content opens.
4. **Readable tactics.** Card effects, enemy intents and costs are clear before you commit. The horror is in the art, never in hidden rules.
5. **Runs as temptation.** The map asks what you will pay to linger, to return, or to take a gift from the Bloom.
6. **Flesh horror at dusk.** The Bloom's soft flesh pinks glow against deep plum dark. The beauty and the horror come from the same source.

## Ethics contract

Bloomdrawn has no real-money transactions of any kind, and nothing in the game exists to create pressure to spend or to log in. These rules outrank every other section.

- **No purchases.** No paid pulls, premium currency, battle pass, cosmetics, bundles or ads-for-rewards.
- **Direct pulls.** A reward that says "1 pull" is one pull. There is no gem-to-ticket conversion chain, and no other currency converts into pulls.
- **Visible odds.** At the banner, the pity count is always on screen, and rates, guarantee state, pool contents and pull history are one click away (Rules, History, Switch; owner, 29 Oct).
- **No walls.** No energy, stamina or daily caps. Progression systems create goals and challenges, never gates on play time.
- **No pressure.** No expiring offers, streak punishments or login chores. A character never becomes permanently unobtainable.
- **P0 is complete.** A character at zero dupes fully performs her role. Dupes deepen an investment; they never fix a broken kit.
- **Honest previews.** Every mechanical consequence (a Symptom's card, a Collapsing tile, an upgrade's cost) is shown before the player commits.

## Combat

Combat is turn-based against visible enemy intents: you get 6 Mana and a 5-card hand drawn from the party's shared deck, and you usually afford two or three cards a turn. All numbers in this section are starting values for tuning.

### The turn

1. **Turn start.** Party Shield clears. Mana refills to its maximum (6 base). Start-of-turn effects resolve. Draw up to 5 cards in hand.
2. **Action.** Play cards, fire ready ultimates, and hover or focus anything for its details. Each action resolves fully before the next.
3. **Cleanup.** Unplayed cards are discarded unless they Retain; Fleeting cards go to the Graveyard. Held Rituals get 1 cheaper.
4. **End of turn.** Scheduled effects fire, then all Tentacles attack, then damage-over-time ticks.
5. **Enemy phase.** Enemies act one at a time, in slot order, exactly as their intents showed. Then new intents are revealed.

There are no extra turns or bonus action phases. Effects can refund Mana, draw, discount or delay enemies, but the turn structure never changes.

### Mana, hand and deck

- **Mana:** 6 base, the maximum, fixed at 6 today; nothing raises it yet. Unspent Mana is lost at refill.
- **Hand:** draw to 5 at turn start (retained cards count). Maximum hand 10; draws beyond it stay in the deck.
- **Deck:** 20 starting cards (4 characters × 5). The discard pile reshuffles only when a draw needs it.
- **Graveyard:** exhausted, Transcended and Fleeting cards leave combat.

| Personal card | Cost | Purpose |
| --- | --- | --- |
| Strike | 1 | Damage scaled by the owner's Attack; charges her ultimate |
| Defense | 1 | Shield scaled by the owner's Defense; charges her ultimate |
| Transcend | 3–5 | Once per combat; upgrades the owner and charges her ultimate heavily |
| Flavour A | 2–5 | The character's Domain engine card |
| Flavour B | 2–5 | A second engine, payoff or utility card |

One recorded exception: Sabina's Hymn of Debt is a Flavour B card at cost 0 (owner, 20 Dec; `COST_EXCEPTIONS` in `src/content/validate.ts`).

### Survival

The party shares one HP pool, equal to the sum of the four characters' Max HP. Current HP carries between fights; Shield does not. A shared bar shows incoming damage from all visible intents, and the party's damage over time that lands after them, marked Safe when Shield covers it and with a skull when it is lethal.

### Crit

Every character has Crit Rate (5%) and Crit Damage (+50%, so a crit deals 150%); Attackers gain more at each ascension. Only the party's damage hits crit, each hit rolled on its own, Tentacle volleys and ultimates included. Status ticks, HP loss (detonations), heals and Shields never crit, so status builds are the predictable way to deal damage. **An enemy never crits**: intents are exact. A card shows its normal number; raised, it shows its crit number and chance. Crits pop larger, in gold, with "!" (owner, 31 Oct; `docs/notes/m6-scaling.md`).

### Launch statuses

| Status | Effect |
| --- | --- |
| Bleed | Damage equal to stacks at the afflicted side's end of turn, ignoring Shield (its HP-loss tick bypasses Shield), then −1 stack |
| Poison | Damage equal to stacks at end of turn, blocked by Shield; does not decay on its own |
| Vulnerable | Takes 50% more damage for N turns |
| Weak | Deals 25% less damage for N turns |
| Stun | Skips its next action |
| Delay | Skips its next action; its shown intent carries over to next turn |
| Falter | What a resisted Stun or Delay becomes on elites and bosses: the enemy acts at 25% reduced output |
| Cocooned | The Cocooned Scout's own ward, one turn in a cycle of four: it takes no damage until its next action. Statuses still land and tick, and volleys pass it by |

Enemy intents always show the exact action and number. Random targets are labelled as random, and previews use the same rules code as resolution.

## Domains

Every character belongs to one of four Domains, and each Domain is its own combat engine. Resources are pooled per Domain across the party, so two Flesh characters share one Embryo pool.

| Domain | Morimens parallel | Resource | Builders | Payoff | Scales by |
| --- | --- | --- | --- | --- | --- |
| Flesh | Caro | Embryo | Generate Embryo | Spenders: a basic effect, plus a bonus effect when Embryo is consumed; damage over time | Build/spend rhythm and DoT stacks |
| Rapture | Aequor | Tentacles + damage per hit | Add Tentacles | Every Tentacle attacks at end of turn; spenders trigger extra mid-turn volleys | Count × damage (2 × 30 grows to 10 × 300) |
| Spirit | Original | Essence | Generate Essence | Ritual cards: expensive, Retain, 1 cheaper each turn held, scale hard with Essence | Essence and time held |
| Unbound | Chaos | None | — | Buffs, debuffs, Mana and draw economy, control and cost changes | The engines of the Domains it supports |

### How each Domain feels

- **Rapture snowballs.** Volleys start weak, but the count keeps growing across turns until it is overwhelming.
- **Flesh has two tracks:** set up and burst (build and spend), with damage over time filling the gaps and wearing enemies down every turn. Damage over time can snowball too, but slower than Tentacles.
- **Spirit trades hand space for a delayed payoff.** Fire a Ritual early at full cost when racing the enemy, or hold it and play other cards while it gets cheaper.

### Rules per Domain

- **Flesh.** A spender never consumes Embryo unless its bonus effect actually resolves. Bleed and Poison are Flesh's damage over time. Support characters add Embryo generation, card duplication and ultimate charge.
- **Rapture.** Mid-turn volleys do not consume Tentacles. Volleys hit the lowest-HP enemy first, and excess damage carries to the next.
- **Spirit.** Spirit does not normally spend Essence; a character may break this as her defining exception. The decision is to fire a Ritual now at full cost, or hold it and fire cheaper later while it occupies a hand slot.
- **Unbound.** No resource and no shared mechanic. Unbound characters are designed to slot into any team and make another Domain's engine better.

Any composition of four is legal. Same-Domain stacking deepens one engine; mixed teams trade depth for coverage.

## Characters

A run party is exactly four unique characters. Each brings her stats, five personal cards, a passive, an ultimate and her Domain engine, and every playable character is SSR.

### What a character contributes

- **Stats:** HP, Attack, Defense, Crit Rate and Crit Damage. HP adds to the shared pool. Her cards' damage, Shield and the Bleed and Poison she applies are ratios of her Attack or Defense (Strike is 200%–300% of Attack), and heals a share of the party's max HP, so every source of a stat feeds every card (owner, 31 Oct; `docs/notes/m6-scaling.md`). Rapture's damage per hit starts at 80% of the party's average Attack and each gain is a share of the card owner's Attack as it is played.
- **Role:** how her stats grow, fixed per character: Attacker (Virelle, Isadora, Kibane, Beatrix), Support (Maelia, Leonora, Hester, Ottilie, Yue, Marguerite, Naftita, Faustina), Hybrid (Agathe, Anthe, Perpetua, Sabina, Aranea) or Sentinel (Lian) (owner, 31 Oct; `docs/notes/m6-scaling.md`).
- **Five personal cards:** one copy each of Strike, Defense, Transcend, Flavour A and Flavour B (cost bands in Combat).
- **Passive:** always labelled as combat-scoped or run-scoped.
- **Ultimate:** a gauge from 0 to 100, fired by a deliberate confirm during the action phase. Ultimates cost no Mana unless stated.
- **Generated cards:** cards her kit creates, each declaring where it goes and whether it lasts the combat or the run.

### Ownership

Every card has an owner. It reads that owner's stats, charges that owner's ultimate if it is a Strike, Defense or Transcend or its text says so, and spends from the shared Domain pool. Cards gained during a run must be assigned to an eligible owner before they enter the deck. The exception is ownerless party cards, Symptoms and Curses: they have no owner in the run deck, and in combat the front member is their play source, stat source, trigger source and lunge actor (owner, 19 Oct; Curses 24 Dec).

### Ultimates persist across the run

Ultimate gauges carry from fight to fight for the whole run. Spending an ultimate on a normal fight or banking it for the elite is part of routing. Cards and passives can feed gauges, and some builds are designed around firing ultimates often.

### Transcend

Transcend resolves at most once per combat and then goes to the Graveyard. It upgrades its owner's ultimate for that combat, adds heavy gauge charge, and may create a generated card. A character must still function before she Transcends.

### Bloom relationship

How the Bloom has touched a character is recorded in this document and in her art briefs only, not in her content (character content has no `bloom` field). The Domain sets a default lean, but the choice is per character, which keeps the roster from converging.

| Relationship | Meaning | Drawn as |
| --- | --- | --- |
| Embraced | Welcomed it; it grows openly | Prominent Bloom anatomy |
| Grafted | Changed partly or against her will | One limb or patch, sutured or bound |
| Resisting | Kept out by strength, will, spirit or divine purity | No Bloom anatomy; optionally a ward, scar or burned-off shoot |
| Untouched | Unaffected, or simply human | No Bloom marks |

Leans (for designs made from little guidance; the owner's own visual guidance overrides them, 17 Dec): Flesh is almost always Embraced or Grafted. Rapture's tentacles are mandatory, but the character herself can sit anywhere. Spirit is fully open. Unbound is usually Untouched or Resisting.

**Anti-sameness rule:** within a Domain, no two characters may share all three of main silhouette feature, Bloom relationship and colour lead.

The roster is mostly adult women. Characters are designed to be desirable to collect through elegance, confidence, menace and tenderness, never through body display alone. Ages, builds, cultures and silhouettes vary deliberately.

## Launch roster

The roster is eighteen characters: four Flesh, five Rapture, five Spirit and four Unbound. The starter four (one per Domain) are owned from the first session. There is no dedicated tutorial (owner, 24 Dec); the other fourteen are in the character banner pool from the start. The starters never enter a banner; their dupes are bought in the Profile Shop (owner, 25 Oct). The survival kits (owner, 9 Dec; joined 13 Dec; `docs/notes/survival-kits.md`) added a healer to each Domain to the banner pool, the Flesh battery (joined 19 Dec; `docs/notes/battery-kit.md`) and the quartet kits (joined 20 Dec; `docs/notes/quartet-kits.md`) brought every Domain to four, and Sabina (joined 20 Dec; `docs/notes/sabina-kit.md`) and Aranea (joined 22 Dec; `docs/notes/aranea-kit.md`) are the fifths for Rapture and Spirit. Names marked (w) are working names.

| Character | Domain | Slot | Role | Bloom |
| --- | --- | --- | --- | --- |
| Maelia, Midwife of the Bloom | Flesh | Starter | Support/engine | Embraced |
| Agathe, the Choir-Mother | Rapture | Starter | Tentacle builder | Embraced |
| Anthe, the Sphinx's Vigil (w) | Spirit | Starter | Essence builder | Grafted |
| Leonora, the Quartermaster | Unbound | Starter | Economy | Untouched |
| Virelle, the Open Wound | Flesh | Banner | Striker | Grafted |
| Isadora, the Ecstatic | Rapture | Banner | Spender/scaler | Embraced |
| Kibane, the Nine-Tailed | Spirit | Banner | Ritual nuker | Resisting |
| Hester, the Snare-Warden (w) | Unbound | Banner | Debuff/control | Untouched |
| Ottilie, the Graft-Nurse (w) | Flesh | Banner | Healer: Bleed and Embryo | Grafted |
| Perpetua, the Anointer (w) | Rapture | Banner | Healer: Tentacles | Embraced |
| Yue, the Jade Hare (w) | Spirit | Banner | Healer: Rituals and Essence | Embraced |
| Marguerite, the Expedition Medic (w) | Unbound | Banner | Healer: mending and cleansing | Untouched |
| Naftita, the Twice-Given (w) | Flesh | Banner | Battery: ultimate charge and card copies | Untouched |
| Faustina, the Candle-Keeper (w) | Rapture | Banner | Spends Tentacles for Shield and ultimate charge | Embraced |
| Lian, the Stele-Bearer (w) | Spirit | Banner | Sentinel: Rituals into Shield, damage from Defense | Untouched |
| Beatrix, the Last Word (w) | Unbound | Banner | Attacker: marks with Weak and Vulnerable, then finishes | Untouched |
| Sabina, the Offering Saint (w) | Rapture | Banner | Hybrid: Sacrifice debts that come due each turn | Embraced |
| Aranea, the Last Thread (w) | Spirit | Banner | Hybrid: executes enemies whose Final Verdict reaches their HP | Untouched |

### Kits and looks

Kits are direction, not final numbers. Each look is written as a brief an artist can draw.

- **Maelia.** *Kit:* bonus Embryo generation, ultimate charge for the party, card duplication, Poison from pollen. Ultimate consumes all Embryo for a party heal and Shield. *Look:* 40s; tall, hooded robes of layered petal-membrane with veins in the folds; brass staff ending in a glass orb with an embryo bud inside; seed pods hanging from her sleeves like rosary beads. Blush, ivory, brass.
- **Agathe.** *Kit:* Tentacle builders; starts each combat with a Tentacle; ultimate summons a burst of Tentacles. *Look:* 50s; heavy violet robes, gold-embroidered stole, censer on a chain, chalk-stained hem; flesh-pink tentacles rise from a chalk circle at her feet and coil around her raised arm. Bruise violet, green-gold, candle-wax ivory.
- **Anthe.** *Kit:* starts each combat with 2 Essence and gains Essence for each Ritual held at end of turn; reduces Ritual costs; ultimate converts held turns into Essence. *Look:* 30s; Greek sphinx source; broad and regal; tawny lion ears and tail; folded feathered wings whose flowered tips are bound in gold thread; linen chiton, gold-leaf collar, a votive candle in hand. Ash, gold leaf, smoke lavender.
- **Leonora.** *Kit:* Mana now for Mana debt later, draw, next-card cost reduction; ultimate refunds the turn's Mana. *Look:* 30s; long travelling coat with a dozen pockets; brass balance scale at her hip; leather ledger with a red wax seal. Oxblood and brass.
- **Virelle.** *Kit:* applies Bleed; her Strike leaves a free Fleeting copy when it consumes Embryo, and Open the Wound consumes Embryo so the enemy loses HP equal to twice its Bleed stacks (the Bleed stays); ultimate is a flurry against every enemy that adds Bleed per hit. *Look:* 20s; lean duelist's stance; one arm blossomed from shoulder to wrist with pink thorn-spurs at the elbow; fitted bodice laced with surgical thread. Rose, raw pink, arterial red.
- **Isadora.** *Kit:* raises damage per Tentacle; spenders trigger mid-turn volleys; ultimate makes the turn's volleys hit twice. *Look:* 20s; caught mid-dance, head thrown back; torn devotional veil, bare feet, ankle bells; four tentacles from her back arcing like ribbons, petal-tipped. Ivory, violet, green-gold.
- **Kibane.** *Kit:* starts each combat with 2 Essence; holds expensive Rituals that grow huge with Essence and hit every enemy (owner, 5 Dec). Her exception: her ultimate consumes all Essence for one massive hit on every enemy. *Look:* 20s; pure kyubi, keeping the Bloom out by strength of spirit; fox ears and nine tails; foxfire wisps; red-and-white shrine-dancer outfit and a clawed gauntlet. No petals.
- **Hester.** *Kit:* applies Vulnerable and Weak, Delays intents; ultimate snares every enemy, skipping their next action. *Look:* 30s; wide-brimmed hat; weighted net over one shoulder; iron hooks and bone whistles on her belt. Moss, leather brown, iron.
- **Ottilie.** *Kit:* at end of turn heals for each enemy with Bleed or Poison; Graft spends Embryo on a larger heal; Living Stitch applies Bleed to every enemy; ultimate heals the party and Poisons every enemy. *Look:* 20s; sleepy-eyed and gentle; a giant curved silver suture needle carried over her shoulder like a scythe, its pink thread spooling from a glowing blossom in her left forearm; rose-red cross-stitches across her nose and down her left cheek that run on onto her collar, with tiny blossoms at the knots; ivory nurse's dress, capelet and apron with a red cross-stitch hem; tall folded nurse's cap with a rose; long silver hair in braids that turn rose-pink. Ivory, rose, silver.
- **Perpetua.** *Kit:* heals a little each turn her Tentacles attack; Last Rites heals for each enemy its volley defeats; ultimate gains Tentacles and heals for each one. *Look:* 30s; serene, eyes closed; very long silver-grey hair; ivory gown with gold embroidery, an olive-green stole embroidered with gold lilies, a violet underskirt; one hand raised in blessing; a tall gold staff topped with a gold chalice of amber oil, from which three flesh-pink tentacles rise, each ending in a pink lily. Ivory, antique gold, olive green, violet.
- **Yue.** *Kit:* gains Essence at combat start and heals for each Ritual held at end of turn; Rite of Mending, a Ritual, heals more with Essence; ultimate heals by Essence without consuming it. *Look:* 20s; bright and cheerful; long white hare ears and a short white tail; silver hair pinned up with pink lilies and a gold hairpin; ash-grey robes embroidered with gold flowers and a jade-green sash; a jade mortar on her hip; a pale-wood pestle-staff with a jade head in a gold filigree collar; pink lily vines climbing her staff and robes; paper parcels tied with red cord at her sash. Ash grey, jade, gold leaf, lily pink.
- **Marguerite.** *Kit:* at turn start mends a share of the damage the party took; heals after a won fight; clears the party's Bleed and Poison; Tourniquet heals when the party is low; ultimate heals and cleanses. *Look:* 30s; brisk, round gold spectacles, short dark curls; olive-khaki field coat with brass buttons and gold yarrow embroidery at the hem, over a slate-blue skirt; a white armband with a black yarrow sprig; three brass-capped amber vials on a chest bandolier and three more on her belt; a dark brown leather satchel spilling bandages; a rolled stretcher on two poles across her back. Olive khaki, slate blue, iodine amber.
- **Naftita.** *Kit:* whenever the party consumes Embryo, charges the lowest ultimate gauge; her Strike and Defense consume Embryo to charge the whole party; Twinning copies another character's card at 1 less; Renewal discards the hand and draws one more; Blessing of Plenty charges a chosen party member and refills Mana; her cards make Libations, free cards that give Mana; ultimate copies a card from the draw pile at no cost. Her signature, Horn of Plenty, gives each card she plays other than a Strike 1 Embryo before it resolves, raises her hand size by 1, and charges her ultimate by 1 for each Embryo she consumes (+1 per reinforcement step). *Look* (owner's guidance, 17–19 Dec, over the leans: a goddess of plenty, untouched, no Bloom growths): 20s, tall and regal, curvy; warm tanned skin; very long white hair in two braids bound with gold rings; two medium plain horns, brown fading to ivory, sweeping back; white silk wrappings and a long slit skirt; a gold collar of hammered discs, gold armlets and anklets, bare feet; a gold horn of plenty engraved with scrollwork, brimming with pearls. White, gold, warm tan.
- **Faustina.** *Kit:* never adds Tentacles; she spends them. Wax Seal gives Shield for each Tentacle she consumes and charges her ultimate; Candlemas consumes a Tentacle for more Shield only, and Sealed Procession and The Door Is Barred gain Shield and consume Tentacles for more Shield and draw; ultimate gives Shield and a lasting Shield each turn for the rest of the fight. Her signature shields the party for each Tentacle she consumes. *Look* (`docs/notes/quartet-kits.md`): 27; tall and voluptuous; deep umber skin, honey-gold eyes, long loose dark curls with nothing on her head; an off-shoulder bruise-violet velvet gown over a brass-boned corset, a wax-stiff ivory stole embroidered with green-gold eyes; a flat, symmetrical arched oak chapel door planted like a tower shield, wax pouring over its top and tentacles holding candles behind it; a bell-headed snuffer staff. Bruise violet, candle-wax ivory, green-gold, worn brass.
- **Lian.** *Kit:* the first Sentinel; her damage reads Defense, not Attack. Foundation gives Shield whenever she plays a Ritual; Stele Fall, a Ritual, hits every enemy for Defense × (0.5 + Essence) without spending it; Stone Chant and The Gate Stands gain Essence and Shield; ultimate hits every enemy, growing with Essence and consuming none, and gives Shield. Her signature deals damage to every enemy the first time each turn she gains Shield. *Look* (`docs/notes/quartet-kits.md`): 28; tall, statuesque and athletic; a few fine dark scales at her temples, amber-gold eyes, a high jet-black ponytail pinned with a gold cloud-scroll hairpin; an ash-grey halter wrap, a gold collar of leaf plates, a tortoiseshell pauldron, a smoke-lavender sash; a towering black basalt stele carved with gold cloud scrolls and topped with a pale-gold flame. Ash grey, smoke lavender, antique gold, black basalt.
- **Beatrix.** *Kit:* marks, then finishes. Verdict makes her hit harder on enemies with Weak or Vulnerable; Indictment applies both before it hits; Reckoning deals more for each mark on its target; The Verdict Is In marks heavily and draws; ultimate, Last Word, is aimed at one enemy and deals more for each mark on it. Her signature adds damage against marked enemies and gives Mana on her first kill each turn. *Look* (`docs/notes/quartet-kits.md`): 27; tall, curvy and long-legged; raven-black high ponytail with one ivory streak and a cinnabar ribbon, steel-blue eyes, a beauty mark; a laced charcoal leather corset with a high collar, an ivory capelet with four brass buttons, a closed ivory bud at her throat, thigh-high boots, a ring of iron keys; a huge square-tipped headsman's sword on her shoulder with a brass seal medallion and a red-ribboned grip. Charcoal black, bone ivory, cinnabar red, worn brass.
- **Sabina.** *Kit:* turns damage into Sacrifice, an enemy status that hits at end of turn, ignoring Shield, then halves. Votive Debt turns a share of her own card and ultimate hits into Sacrifice on the target; Rite of Offering marks every enemy with Offering Rite, so the party's hits on them (never status ticks) add Sacrifice too; Hymn of Debt gives Mana and draw now for Self-Sacrifice, party HP owed next turn, forgiven if it is discarded unplayed; The Heart's Vow marks every enemy and raises Votive Debt for the rest of the fight. Her ultimate, The Offered Heart, gives Shield, inflicts Offering Rite on all enemies, hits the enemy with the highest HP five times, triggers a volley, then owes 5% Self-Sacrifice next turn (Transcended: more Offering Rite and damage). Her signature makes Offering Rite convert more and seeds Sacrifice on the least-marked enemy each turn (`docs/notes/sabina-kit.md`). *Look:* 23; the cult's beloved idol, soft and a little unsettling, with a sweet worshipping smile; candle-wax ivory skin, green-gold eyes, very long wavy pale lilac hair with crimson-tied braids and a thorned gold circlet, hood down; an off-shoulder bruise-violet bodice, an ivory sash embroidered with green-gold eyes, a slit violet-over-ivory skirt, strappy sandals; she cradles a heart-shaped gold reliquary with a green-gold flame; four tentacles with pale-pink flower-bell tips rise from a chalk circle at her feet, two wrapping her calves. Bruise violet, candle-wax ivory, green-gold, pale lilac, antique gold, wine-red cords.
- **Aranea.** *Kit:* writes Final Verdict, an enemy status that deals no damage and never fades; when its stacks reach an enemy's current HP, it is executed at once (a Boss loses only its current bar). Weave the Verdict, a Ritual, puts it on every enemy and makes a Guiding Strand, a free card that costs party HP and gives a Thread; Loom of Fate raises her Final Verdict for each Thread held. Her Pursuits put a large amount on the enemy with the lowest HP: The Loom Is Set performs one the first time each turn another party member plays a card; Bind the Loom gives Shield and draw, and more Strands from the next Weave. Her ultimate shields, performs a Pursuit, and for the rest of the turn spends a Thread on another whenever another party member plays a card. Her signature performs one on the wielder's first Strike and first Defense each turn (`docs/notes/aranea-kit.md`). *Look:* 27; a calm, faintly amused weaver of fate, tall and slender with a very full bust; warm olive skin, molten-gold eyes; very long ash-blonde hair fading to smoke lavender, in a high bun with a side-swept fringe and a loose side braid, a gold spider hairpin with bead chains and a short lace shroud; an off-shoulder ash-grey bodice with gold web filigree, a web choker, smoke-lavender sleeves, a corset-belt with a spider clasp, a slit ash-grey and lavender skirt, strappy sandals; eight slender mauve-grey spider limbs with gold joints fan out from her back, pale-gold threads strung between them; a gold drop spindle in her hand and small gold shears at her hip. No flowers or vines. Ash grey, smoke lavender, antique gold.

Roster spread: ages 20s to 50s; Greek, Japanese and original sources; all four Bloom relationships. Gloomdrawn's Kibane art is a usable base without its dragon horns. Gloomdrawn's Thalassa and Nerissa are retired as designs because they are sea-coded.

## The Labyrinth

The run map is a board of hex tiles that the player roams freely, like a board game. Most tiles are just path; the rest hold fights, events, shops, camps, Symptoms, Collapsing tiles or Bloom nodes. A standard run targets 35–70 minutes and 8–10 fights: 5–7 normal fights, 2 elites and a Boss, before any Bloom-node fight.

### Tiles

| Tile | On entry | Afterwards | Advances the Bloom clock |
| --- | --- | --- | --- |
| Entrance | The party starts here | Never changes; walked like path | No |
| Path | Nothing | Same | No |
| Normal | A fight | Becomes path | Yes |
| Elite | A harder fight, better reward | Becomes path | Yes |
| Boss | The final fight | Run ends | — |
| Event | A choice | Becomes path | Yes |
| Shop | Stock is revealed | Stays open; keeps its stock, prices and sold-out state all run | No |
| Camp | Rest, Purge or Vigil now, or step off and keep it for later | One use; becomes path once used | Using it: yes. Passing: no |
| Symptom | The exact card is shown; accept it to pass | Fires once; free to pass after | No |
| Collapsing | Nothing | Gone once you step off; shown as a ruined, impassable tile | No |
| Bloom node | From Fruiting on, one is sown on a path tile near the party every 6–10 tiles walked; on entry choose its fight (from the normal pool), a 50/50 gamble to lose or heal 10% of current HP, or take its Symptom card | Becomes path | No |

Cleared tiles never respawn, so rewards are finite and backtracking cannot farm.

### Motifs

Maps are stitched from hand-authored motifs: a main route to the Boss, with loops and branches hanging off it. A validator checks every order in which the player could use Collapsing tiles. From every reachable tile, a path to the Boss must survive, so the player can never be stranded.

### The temptation loop

The canonical side motif is a ring from the main route to a Shop and back. The first visit is free; returning costs a Symptom.

```
            Path ───────────── SHOP ───────────── Collapsing B
           /    \                                     │
  Collapsing A   Symptom                             Path
           \    /                                     │
            Path                                      │
             │                                        │
  main ── Motif entry ─────────── Path ───────────────┘
```
(Left side reaches the Shop through two parallel tiles, Collapsing A and the Symptom. Right side's only link is Collapsing B.)

First visit: in through one Collapsing tile, out through the other, each vanishing as you step off. On any return, the Symptom is the only way back to the Shop. Taking the Symptom on the way in pays the toll early and keeps both Collapsing tiles.

### Fog of war

- The path's layout is revealed within 3 tiles of where the party has been, so the edge of the known map shows whether a tile leads on or ends.
- A tile's contents are revealed within 2 tiles.
- The map view stays centred on the party, so the board's extent never hints where the Boss is.
- Shops, Elites and the Boss are landmarks, visible from further away.
- Collapsing, Symptom and Bloom node tiles are always marked once revealed.

### The Bloom clock

The region blooms as the expedition lingers. Fights, Events and using a Camp advance the clock; walking, shopping, Symptoms and Bloom nodes do not. Each stage shows on the map, and over its fights, as falling pollen, thicker at each stage; the tiles themselves are left as painted (owner, 4 Dec: marks painted over the tiles spoil the map's art). Options' Visual tab can turn the pollen off.

| Stage | Starts at tick | Pollen | Effect |
| --- | --- | --- | --- |
| Dormant | 0 | None | Baseline |
| Seeded | 3 | A few motes | Enemies +10% HP and damage; +10% Obols |
| Rooted | 6 | More | Enemies +20% HP and damage; +20% Obols |
| Flowering | 9 | Drifting thickly | Enemies +35% HP and damage; +35% Obols; unseen normal fights may become elite-grade (1 in 3); the Boss direction shows on the map |
| Fruiting | 12 | Thickest | Enemies +50% HP and damage; +50% Obols; Bloom nodes appear; the Boss fights its Fruiting encounter; banked Memories, Ducats and win pulls are doubled |

The tick counts and stage effects are the built values, kept in M6.12 (owner, 6 Dec).

## Enemies and encounters

Enemies are things the Bloom has taken, fought in three tiers. An enemy's art stays the same at every Bloom stage; falling pollen over the battlefield shows the stage (see "The Bloom clock"). Clicking an enemy's plate or its sprite in combat opens a small window with its description and moveset: every move it can use, in the words and live numbers it would use now; a Boss lists each HP bar in turn, its later phases under their names and its Rouse included. Its Close button, Escape or a click outside dismisses it, and the hand waits while it is open (owner, 24 Dec).

| Tier | Shape | Rule |
| --- | --- | --- |
| Normal | 1–3 enemies, simple patterns | Modest Obols and a card reward |
| Elite | One elite or a coordinated group; each tests one thing (heavy Shield, punishing slow setups, swarming) | Better rewards: more Obols and a relic, no card; tests, never hard counters to a whole Domain |
| Boss | Phases with telegraphed transitions; control resistance | Ends the run; never relies on hidden instant-kills or unexplained immunity |

### Roles

Encounters mix five roles so that reading intents matters: **attacker**, **defender**, **buffer**, **debuffer** and **summoner**. A summoned enemy joins the turn order next round unless its summon says otherwise.

- **No enemy hit ignores Shield** (owner, 31 Oct). Shield is the party's only universal defence, so every enemy hit, elites, Bosses and Trial bosses included, can be blocked; only damage-over-time ticks, such as the Bleed an enemy applies, bypass it, as the party's own Bleed does to enemies.
- **A countdown Burst is a choice, never a tax** (owner, 31 Oct). An enemy may destroy itself with a Burst only if its intent shows the Burst coming a turn ahead, Shield blocks it, it stays near half the party's HP or less, and killing the enemy first cancels it. No enemy explodes or deals damage on death.

### Who they are

- Wildlife, livestock and villagers of the region.
- Members of earlier expeditions, still in their packs, lanterns and survey coats.
- Bloom cultists: Rapture's dark mirror, in robes with censers.
- Plants that move: root-mats, pod-throwers, petal horrors.

Deeper is further into the Bloom (owner, 31 Oct): Depths 1–10 are creatures and people the Bloom has taken; 11–20, hybrids of two or three animals with the joins visible; 21–30, people and their gear remade into single bodies; 31–40, the Bloom's own creatures, with no single host; 41–50, its source. A deeper design is never less transformed than a shallower one, and detail and glow rise with depth.

### The Bloom stage in fights

An enemy's art doesn't change with the Bloom clock: falling pollen over the battlefield shows the stage instead (see "The Bloom clock"), and per-stage enemy overlays were dropped (owner, 20 Dec).

### Layout

Enemies stand on the right of the stage, the party on the left. Independently targetable enemies never overlap their target areas, HP or intent labels. Bosses take a large anchor, with adds in side lanes; an add may overlap the anchor's body as long as it is smaller than the anchor, and smaller enemies are always drawn in front of larger ones, so no add is ever hidden; within a size, whoever stands lower is in front, as in the party (owner, 1 Nov). Aiming picks whoever is drawn in front.

### Bosses

- **One HP bar per phase.** Blips under the bar count the bars still to come. When a hit empties a bar, the rest of the hit is lost and the next bar comes up full.
- **The phase change is a breath, shown.** The Boss is immune to damage until its next action, a Rouse that clears its statuses and starts the next phase. Specific pierce or stacking instant-death effects may later get past it.
- **The Bloom clock doesn't scale bosses.** Fruiting changes them by design instead: the Boss fights its Fruiting encounter, a different second phase with its own moveset (owner, 24 Oct). The Fruiting forms exist for the run Bosses but reuse the Boss's sprite; there is no separate Bloomed art yet.

## Run economy and rewards

Inside a run the player earns Obols, cards, relics, Symptoms and Curses. All of them vanish at run end except profile rewards, which are banked.

- **Obols:** run-only currency, earned from normal, elite and Bloom-node fight wins and Events; the Boss gives none. It is finite, because cleared tiles never respawn.
- **Shops:** stock and prices are fixed by the run seed when first revealed, then persist all run. A premium relic may be unaffordable on first visit by design, which is what makes the temptation loop work. Two services are offered once per Shop: Mend (heal a share of max HP) and Remove a card (45 Obols, any run deck entry except a Symptom; starter cards cannot be removed). No selling and no infinite loops.
- **Card rewards:** offered from the pool of reward cards a party can own: each party member's own two reward cards, each party Domain's generic card, and Unbound's generic card always. A generic card goes to a random eligible owner (Unbound's to any member), and the preview shows its numbers with that owner's stats.
- **Relics:** run-scoped items with clear triggers, in Common, Uncommon, Rare and Cursed tiers. They create build direction, such as more Mana, hand manipulation or ultimate feeding, more than flat stats.
- **Symptoms:** cards with both a real benefit and a real cost, taken at Symptom tiles. The drawback must matter in ordinary play; some builds will seek them out.
- **Curses:** purely harmful party cards in two scopes. Run-scoped Curses live in the run deck (Events grant them for now) and leave only by a Camp's Purge or a Shop's card removal. Combat-scoped Curses are built for an enemy to add to the party's hand during a fight and vanish when it ends, but no enemy does so yet (owner, 24 Dec); Gnawing Doubt is the example. No Curse has an owner; the front member plays it.
- **Camps:** one use each. Rest heals 30% of max HP, Purge removes one run-scoped Curse from the deck, and Vigil charges every party member's ultimate by 25. Any service ticks the Bloom clock. Symptoms stay untreatable.

### Banking at run end

| Outcome | Banked to profile |
| --- | --- |
| Victory | 5 Purified Blooms (10 if the Boss fell at Fruiting); Memories and Ducats for the Boss, each elite and each normal fight won, doubled at Fruiting and scaled by depth; one random ascension material (never doubled or depth-scaled) |
| Defeat or abandon | For each elite beaten, up to 3: 1 Purified Bloom (never depth-scaled) and 1 Clear Memory and 150 Ducats (depth-scaled). A run quit before any progress banks nothing, and no route banks more than playing to win |

Never banked: Obols, run cards, relics, Symptoms, Curses or run HP. Every source of pulls, EXP items, ascension materials and Ducats is earned in play: runs, depth, ascensions, Trials and profile levels. Nothing is timed, and nothing sells pulls.

## Meta progression

Bloomdrawn keeps a Morimens-style RPG layer: characters level, ascend, take dupes and wield weapons, so the player can out-grow hard content and push deeper. Nothing in it is gated by time or energy.

### Systems

| System | How it works | Why it exists |
| --- | --- | --- |
| Character level | Spend EXP items plus profile money. Stats grow a lot, by role: at level 40 with every ascension, ×5 to ×9 base, about 70% of it from levels and 10% from each ascension (owner, 31 Oct; `docs/notes/m6-scaling.md`) | Stats grow; teams get stronger |
| EXP bank | EXP items in three tiers bank from a won run's fights, elites and Boss (doubled at Fruiting, scaled by depth), a lost run's elite share, and R pull results that are not weapons (1 Faint Memory and 100 Ducats); low tiers cover early levels and refund excess | A newly pulled character can be levelled at once, with no regrinding |
| Ascension | Every 10 levels needs Domain materials plus money, and each gives 1 pull (owner, 30 Oct) | Build checks and challenges between bands |
| Character dupes | Potential, P1–P5 (owner, 15 Nov; called C1–C5 before): passive, stats, a Flavour card, ultimate, a capstone. A copy past P5 converts to Pollen | Pull sink; vertical investment |
| Weapons | Equipped in team presets, one under each member, and a weapon at most once per preset, so each weapon's effect counts once in a team; one weapon may sit in any number of presets, and a run copies its preset's weapons at the start (owner, 15 Nov). SSR, SR or R; a main stat (a share of the wielder's stat, so no weapon levels, on trial: owner, 14 Nov) and an effect; duplicates reinforce it from +0 to +5. Signature weapons are SSR (`docs/notes/weapons.md`) | Pull sink; stats and build options |
| Team presets | Five free presets, each of four places (front first) with a weapon under each; extras bought with Ducats (500, then 250 more each). Party select opens on the chosen preset, and a run copies its preset's weapons | Save a team and its weapons for each Domain mix |
| Gear | Six slots, set bonuses, main stats, substats, rerolls | Deep build tuning; deferred to a later content release (owner, 19 Dec) |
| Profile level | Earned by play (fights, Trials, first Trial clears, SSR pulls, character or weapon), never by EXP items; 1 to 50 on an exponential curve. Profile levels 5, 10 and 15 allow the ascensions at 10, 20 and 30; each level gives 1 pull, and levels 25 and 50 also give an SSR Selector. Rewards are claimed on the profile page, which also shows stats (owner, 31 Oct) | Paces raw power behind real play |

Skill levels (skill items levelling each personal card, the ultimate and the passive individually, raising numbers only) are designed but not built, and deferred (owner, 24 Dec).

**Trials** are optional boss challenges that let the player target a specific material, so no material has a single mandatory source.

- **Trials are the main source of ascension materials.** Each Domain has one boss, in five tiers at levels 10 to 50. A win pays the Domain's material: 1, 2, 3, 3 and 6 at Tiers 1–5 (Tier 4 pays the same as Tier 3). A tier's first clear gives 1 pull (Tier 5: 3) and opens the next tier. A Trial is a fight straight against a boss, with no map; a defeat pays nothing, and attempts are unlimited. Tier 1 is a real challenge, but not impossible: reasonably winnable for a team at its level (owner, 25 Oct; corrected 5 Dec; tiers and pays, 31 Oct).
- **A won run gives one random material, with the Boss victory.** It comes from the Boss only: it isn't doubled at Fruiting, isn't scaled by depth, and isn't given on defeat (owner, 25 Oct). Only Memories and Ducats scale with depth.

### Depth tiers

The player chooses a run depth, about 50 in all, and a depth fields enemies at its own level (Depth 36, level 36), each showing a small level tag; players compare those levels with their own (owner, 31 Oct). Enemy stats scale by level, and rewards by a depth multiplier, both modelled against the party's expected stats and the cost of levelling to 40. Out-statting an earlier depth is intended progression: today's hard tier becomes tomorrow's comfortable one, and the next tier opens. A new profile's first run is Depth 1; then Depths 1–10 are open, and winning Depth 10 opens 11–20, and so on. More enemies, elites and bosses appear deeper.

### Profile Shop

A persistent shop with three tabs (owner, 24 Dec): Character dupes, EXP and Materials. It never sells pulls, and no currency converts into pulls.

- **Character dupes:** buys specific characters' next Potential level for Pollen, the starters' included, so they never need to be in a banner (owner, 25 Oct). Every pull also gives a little Pollen, and a lost 50/50 gives more.
- **EXP:** buys Memories for Ducats.
- **Materials:** buys a Domain's ascension material for Ducats.

## Gacha

Pulls are earned only, spent one-for-one on banners with fully visible odds, pity and history. Pity guarantees at least three SSRs per 90 pulls, one of them the player's Focus.

### Banners

There is no Standard banner to pull on (owner, 28 Oct). With nothing rotating, a Standard banner would offer less than a featured one, and a second currency to prop it up would only add hoarding anxiety.

- **Character banner, with a Focus:** the player picks a Focus from the banner pool and can change it at any time. The pool narrows by Domain, and any character in it can be inspected first (her stats, kit, cards and Potential; on the weapon banner, the signature weapon and its wielder's kit) (owner, 20 Dec). Each SSR is a 50/50: the Focus, or a random other pool character. Pity and the loss count belong to the profile and survive a change of Focus. The pool only grows: a new character joins it for good and can be focused at once (a release can still be showcased on the banner screen). The starters never enter it.
- **Weapon banner:** on the same Purified Blooms, with its own pity and the same Focus rule; its pool is all eighteen signature SSR weapons, one per character and the starters' included (owner, 14 Nov), and its SR and R results are SR and R Domain weapons.
- **One currency:** a Purified Bloom is one pull on either banner.

### Rates and pity

| Rule | Value |
| --- | --- |
| SSR / SR / R | 3% / 15% / 82% |
| Soft pity | None; a flat 3% until the pull-30 guarantee |
| Hard pity (guaranteed SSR) | Pull 30; the counter resets on every SSR |
| Focus SSR | 50/50 at each SSR; a loss is a random other pool character and gives extra Pollen. After two losses the next SSR is guaranteed the Focus. Worst case: SSRs at pulls 30, 60 and 90, the third being the Focus. The loss count resets when the Focus is obtained, and carries over a change of Focus |
| Ten-pull | At least one SR or better |
| Pity families | The character banner and the weapon banner track separately |

### Results

Every result shows its rarity and its family: SSR character, SSR signature weapon, SR or R weapon, or Memories and Ducats. Characters are always SSR. On both banners an SR is a random SR weapon, and an R is half the time a random R weapon, otherwise Memories and Ducats. Two tickboxes on the banners, off by default, handle duplicate weapons: **Auto-reinforce duplicates** (into a copy below +5, the wielded one first) and **Auto-salvage duplicates of maxed weapons** (into Pollen). Each weapon is owned once with its step and spare copies; a spare reinforces it or is salvaged by hand, and the weapon itself is never salvaged (owner, 15 Nov; `docs/notes/weapons.md`).

### Pull sources

A new profile starts with 10. A won run banks 5 (10 at Fruiting); a defeat or abandon banks 1 per elite beaten, 3 at most; each ascension gives 1; a Trial's first clear gives 1 (Tier 5: 3); each profile level gives 1, claimed on the profile page. No daily chores.

### Audit

Every pull records banner, Focus, pity and the 50/50 loss count before and after, the result, dupe handling and the pull count before and after. The banner screen warns when the Focus is at P5, since further copies become Pollen (owner, 28 Oct). The full history is in-game, behind History. Gacha randomness uses its own seeded stream and never touches run randomness.

## Identity and art direction

Every art note in this project must be drawable: a concrete noun, a material, a body part or prop, and a colour. If a sentence cannot be drawn, it does not go in the doc.

### The Bloom

- **Vines and tendrils:** flesh-coloured (blush, salmon, raw pink) with visible muscle striation; arterial red in the folds.
- **Petals:** layered and ornate like peony, rose or lotus, but made of skin or membrane; veins show through; cream or ivory edges.
- **Centres:** where the horror sits — a stamen ending in small teeth, or a wet red heart. Used sparingly.
- **Roots:** capillary networks spreading through stone, cloth and skin.
- **Pollen:** pale, warm motes. **Sap:** blood-pink.

Pastel subjects on dusk grounds: the Bloom, the characters and the petals keep their soft flesh pinks, ivories and lavenders, set against deep plum, aubergine and charcoal. The flesh is the light source of every scene.

### Writing and prompt rules

- **Domain names never appear in image prompts or art briefs.** Prompts are built only from visual specs, so a name cannot steer the art. Flesh is exempt in the prompt checker, because it is also the house material (`tools/art/prompt.ts`).
- **Banned words** in art notes and lore: shimmer, fractal, echo, refraction, mirror, liminal, cosmic, ethereal, impossible geometry, pressure, "wrongness", otherworldly.
- The Bloom roots, grafts, buds and flowers. It never "refracts".
- Lore shows consequences — what grew, what it gave, what was lost — and never explains the Bloom's origin in full.

### Domain visual specs

| Domain | Look | Colours | Never draw |
| --- | --- | --- | --- |
| Flesh | Blossoms opening from wounds; embryo buds and seed pods; petals sewn on with surgical thread; umbilical vines | Blush, rose, raw pink, ivory, arterial red | Gore without the flower, zombie rot, biomechanical parts |
| Rapture | Cult robes, hoods, veils, stoles; ritual daggers, censers, candles, chalk sigils, carved idols; flesh-vine tentacles from sleeves, hoods, backs or chalk circles | Bruise violet, sickly green-gold, candle-wax ivory | Fish, fins, scales, gills, coral, shells, anything underwater |
| Spirit | Humanoid first, with mythic parts (ears, tails, horns, wings, scale patches, claws) from one named creature source each; shrine cloth, paper talismans, bells, incense, prayer ribbons, candles | Ash grey, gold leaf, smoke lavender; spirit-fire in pale gold or blush | Full animal forms, animal heads, floating ghosts, sparkles, crystal glow |
| Unbound | Mostly human; identity carried by costume and props; an optional closed bud at a collar, clasp, hairpin or scar | Free per character, outside other Domain palettes | Space, stars, galaxies, fractals, mirrors, glitch effects, eclipses |

### Palette

| Role | Colours |
| --- | --- |
| Grounds (backgrounds, UI panels) | Charcoal plum #1E1519, aubergine #2E1E2A, dusk plum #3D2838, mauve shadow #5A3A4E |
| The Bloom and its light | Petal ivory #F6E6DC, blush #F2C4C4, flesh pink #E8A0A8, raw pink #D9767A, arterial red #8E2C3A |
| Secondary light | Lavender #B9A0D0, lilac glow #D6B8E8 |
| Ornament | Antique gold #B8955A, dark brass #8C6E43 |
| Card rules boxes | Parchment #E8DCCB with ink #2A1E22 |
| Domain accents | Flesh rose #C9566A · Rapture violet #7A4FA0 with green-gold #A8A04A · Spirit gold #C9A45A · Unbound oxblood #8A4038 |

Text on dark panels is petal ivory; text on parchment is ink. Domain colours always come with an icon or label, never colour alone.

### Art style guide

The reference set is the four OpenAI concepts from the earlier builds (the garden combat screen, the Labyrinth map, the Bloom Lash card and the Pale Matron boss screen) plus Gloomdrawn's character sprites. They are references for mood and rendering only; every system, name and UI layout comes from this document.

- **Rendering:** painterly digital illustration with fine linework. Characters have anime-influenced faces and full-body, readable silhouettes.
- **Light:** the Bloom is the light source. Pink and lilac glow comes off flesh, petals and pods; rim light separates every figure from the dark ground. Corners fall into deep vignette.
- **Places:** gothic architecture overgrown by the Bloom — cathedral arches, rose windows, stone stairs, cracked flagstones — with flesh vines through the stonework and flowers of skin in clusters.
- **Ornament:** antique-gold gothic filigree; flesh-vine borders with seed pods; the occasional small eye set in a flower; gem-cut cost markers; parchment rules panels.
- **UI panels:** dark plum glass with a thin antique-gold rule and filigree corners. Buttons are framed plaques, not flat rectangles.
- **Enemy template:** a recognisable creature or person remade by the Bloom. Examples from the references: a skull inside a flesh flower standing on tendrils (Blossom Devourer), a pitted seed-husk (Garden Husk), a flower bell trailing tendrils like a jellyfish (Petal Horror).

**Prompt stem**, prefixed to every image prompt and followed by the specific brief:

> Painterly gothic fantasy illustration, fine linework, anime-influenced faces. Deep plum and charcoal background with soft vignette. Flesh-coloured vines with visible muscle striation, flowers whose petals are skin with fine veins, blush and ivory petals glowing pink and lilac as the main light source. Antique gold filigree accents. No text, no letters, no logos.

**Battle sprite stem**, used instead of the prompt stem for battle sprites, which are side-view battlers in HD pixel style. The brief gives the facing (party right, enemies left), and the art tool adds the background line:

> High-resolution pixel art battle sprite for a side-view turn-based RPG: crisp visible square pixels, clean dark outlines, a limited palette and soft cel shading. Gothic fantasy, anime-influenced face. One full-body figure in a three-quarter view, feet visible, centred, with empty margin on every side. Flesh-coloured vines with visible muscle striation, flowers whose petals are skin with fine veins, blush and ivory petals glowing pink and lilac. Antique gold filigree accents. No text, no letters, no logos, no floor, no cast shadow, no scenery.

**Enemy sprite stem**, used instead of the battle sprite stem for enemies from Depth 11 down, which are creatures more than people (owner, 31 Oct: busy inside, clear outside; show the seams; count the fingers). Humanoid enemies are welcome when they carry more flavour than a job or a plain man. The brief gives the facing, the one beautiful element and any human remnant:

> High-resolution pixel art battle sprite for a side-view turn-based RPG: crisp visible square pixels, clean dark outlines, a limited palette and soft cel shading. Gothic fantasy horror. One full-body creature or figure in a three-quarter view, all of it visible, centred, with empty margin on every side. One bold, simple silhouette that reads at small size, with dense detail inside it. Every join between body parts or materials is drawn as a seam: black sutures, petal collars, root-wrapped joints, skin grown over cloth or metal. Flesh-coloured vines with visible muscle striation, flowers whose petals are skin with fine veins, blush and ivory petals glowing pink and lilac. The glow is soft and comes from flesh, petals, pods and pollen, with no glints or points of light. Every body is solid and opaque; parts lit from inside stay opaque. Every human hand has exactly five fingers; monstrous limbs end cleanly in paws, hooves, talons, blades, tendrils or tools. No text, no letters, no logos, no floor, no cast shadow, no scenery.

**Weapon icon stem**, used instead of the sprite stems for weapon icons (M6.8; owner, 14 Nov: they may be abstract or symbolic where that serves), and for inventory items' icons too (M6.11, 29 Nov), so items and weapons look alike. The brief gives the object, its materials and colours:

> High-resolution pixel art item icon for a turn-based RPG: crisp visible square pixels, clean dark outlines, a limited palette and soft cel shading, matching side-view battle sprites. Gothic fantasy horror. One single object and nothing else, whole, in a three-quarter view, centred in a square frame with empty margin on every side. One bold, simple silhouette that reads at small size, with fine detail inside it. Every join between materials is drawn as a seam: stitching, wrapped cord, petal collars, rivets. Any glow is soft and comes from the object's own petals, wax, pods or flame, with no glints or points of light. The object is solid and opaque. No hand, no person, no text, no letters, no logos, no floor, no cast shadow, no scenery.

**Ornament stem**, used instead of the prompt stem for card-frame ornament (M6.11a; owner, 28 Nov). The game builds each Domain's frame from separate pieces around the card's fixed text areas, so one image holds a kit of pieces set apart: a corner, a crest and a long border strip. The brief gives the Domain's materials and colours:

> Painterly gothic fantasy ornament for a game card frame, fine linework and crisp edges, drawn as separate decorative pieces lit softly from the upper left. Each piece is a single solid object with wide empty space all around it, and no piece touches another. Bold, simple silhouettes that still read when shown very small, with fine detail inside them. Antique gold filigree accents. No card, no panel, no frame behind the pieces, no scenery, no faces, no figures, no text, no letters, no logos.

**Card art stem**, used instead of the prompt stem for card art (M6.11a; owner, 28 Nov: it shows what the card does, never a playable character). The picture fills the card's art window, about three wide by two tall, with the card's left column over its left edge. The brief gives the subject, its materials and colours:

> Painterly gothic fantasy card illustration, fine linework and crisp edges, a wide landscape picture. One clear subject shown large and close: an object, a material or a burst of force caught mid-motion, set right of centre, with the left third of the picture darker and quieter. Deep plum and charcoal background with soft vignette. The glow is soft and comes from flesh, petals, pods, wax or flame, with no glints or points of light; everything is solid and opaque. Antique gold filigree accents where they fit. No people, no faces, no figures, no text, no letters, no logos, no border, no frame.

**Map floor stem**, used instead of the prompt stem for the Labyrinth's floor (M6.11; owner, 28 Nov: each hex is a painted slab of ground, one floor per band of depths). The game cuts each hex from the square at its own offset, so the texture needs no seams and no focal point. The brief gives the ground, its materials and colours:

> Painterly gothic fantasy ground texture seen from directly above, fine linework and crisp edges, filling the whole square edge to edge. Even, soft light from the upper left, with no vignette, no horizon, no walls and no perspective. Small, evenly spread detail with no single focal point, so any part of it can be cut out as a floor tile. Muted and mid-dark, so symbols laid over it stay clear. Any glow is soft and comes from petals, pods or flesh, with no glints or points of light. No people, no faces, no figures, no text, no letters, no logos, no border, no frame.

**Map icon stem**, used instead of the prompt stem for the symbols on Labyrinth tiles and the party's marker (M6.11; owner, 28 Nov). The game sets each tile's symbol on a drawn gold-rimmed disc. The brief gives the object, its materials and colours:

> Painterly gothic fantasy map symbol for a board game, fine linework and crisp edges, lit softly from the upper left. One single symbol or object and nothing else, whole, seen straight on, centred in a square frame with wide empty margin on every side. One bold, simple silhouette that reads when shown 40 pixels tall, with fine detail inside it. Antique gold metal with ivory and one accent colour. The object is solid and opaque, with no glints or points of light. No disc, no badge, no frame behind it, no hand, no person, no text, no letters, no logos, no floor, no cast shadow, no scenery.

**Map overlay stem**, used instead of the prompt stem for marks laid over a whole Labyrinth tile, such as a Collapsing tile's cracks (owner, 28 Nov: large cracks over the entire tile, not a symbol). The game lays one over the tile's own slab of floor, so it works on every band. The brief gives the marks, their materials and colours:

> Painterly gothic fantasy overlay for a board-game floor tile, fine linework and crisp edges, seen from directly above with no perspective. Only the marks themselves on a transparent background, spread across the square from edge to edge, so the game can lay them over any floor. No floor, no ground texture, no loose objects, no people, no faces, no figures, no text, no letters, no logos, no border, no frame.

**App icon stem**, used instead of the prompt stem for the desktop app's icon (owner, 19 Dec: options to pick from). The icon shows from 16 pixels tall in a taskbar to 256 in a file browser, on light and dark desktops alike. The brief gives the emblem, its materials and colours, and any backing shape:

> Painterly gothic fantasy emblem for a desktop application icon, fine linework and crisp edges, lit softly from the upper left. One single emblem and nothing else, whole, seen straight on, centred in a square frame and filling most of it, with a small even margin on every side. One bold, simple silhouette that still reads when shown 16 pixels tall, with fine detail inside it for the large sizes. Strong contrast between its light and dark parts, so it stands out on light and dark backgrounds alike. The emblem is solid and opaque, with no glints or points of light. No hand, no person, no text, no letters, no logos, no floor, no cast shadow, no scenery.

**Title scene stem**, used instead of the prompt stem for the title screen's backdrop (M6.11; owner, 29 Nov: one painted scene behind the name, the menu and the team's front character). The menu sits on the left and the character stands right of centre, so the scene keeps its left side dark and quiet. The brief gives the place, its materials and colours:

> Painterly gothic fantasy illustration for a game's title screen, fine linework and crisp edges, a wide landscape picture of a place seen in depth. The left half is darker, quieter and low in detail, fading into deep plum and charcoal shadow; the scene's light and its focal point lie right of centre and further back, with open level ground in the right half's foreground. Soft vignette. Flesh-coloured vines with visible muscle striation, flowers whose petals are skin with fine veins, blush and ivory petals glowing pink and lilac as the main light source. The glow is soft, with no glints or points of light; everything is solid and opaque. Antique gold filigree accents where they fit. No people, no faces, no figures, no text, no letters, no logos, no border, no frame.

**Title flourish stem**, used instead of the prompt stem for the ornament under the game's name on the title screen (M6.11; owner, 29 Nov). The game writes the name in its own lettering and sets the ornament beneath it. The brief gives the ornament, its materials and colours:

> Painterly gothic fantasy ornament for a game's title, fine linework and crisp edges, lit softly from the upper left. One single wide ornament and nothing else, about four times as wide as it is tall, symmetric left to right, centred with wide empty margin on every side. A bold, simple silhouette with fine detail inside it. Antique gold filigree accents. The ornament is solid and opaque, with no glints or points of light. No panel, no frame behind it, no scenery, no faces, no figures, no text, no letters, no logos.

**Banner scene stem**, used instead of the prompt stem for the banner screens' backdrops (M6.11; owner, 29 Nov: one scene per Domain, chosen by the Focus's Domain, on both banners). The Focus stands large in the middle, with her name or weapon card on the left and the buttons along the bottom, so the scene is a stage: a calm centre with its light behind it and a level floor. The brief gives the place, its materials and colours:

> Painterly gothic fantasy illustration for a game's summoning screen, fine linework and crisp edges, a wide landscape picture of a grand interior seen straight on, like a stage. The middle is a calm, open space with a level floor across the lower third and the scene's soft light far behind it; a tall figure will be painted over the middle later, so nothing there competes with it. The left third and the bottom edge are darker, quieter and low in detail, fading into deep plum and charcoal shadow. Soft vignette. Flesh-coloured vines with visible muscle striation and flowers whose petals are skin with fine veins grow through the stonework, glowing soft pink and lilac. The glow is soft, with no glints or points of light; everything is solid and opaque. Antique gold filigree accents where they fit. No people, no faces, no figures, no statues, no text, no letters, no logos, no border, no frame.

**Never in any prompt or image:** starfields, galaxies or nebulae; underwater scenes, fish, coral or shells; crystal sparkle; neon; glitch effects; fractals or mirrors; any text baked into the image (all words are added by the game).

### Content warnings

The tone is curiosity and unease, never cheap cruelty, and characters are treated with compassion. The game's warnings are listed in `README.md`, so they show on the GitHub page; that is enough for now (owner, 19 Dec). Keep the two lists the same, and add a tag when new content brings a theme that isn't on the list.

Across the whole game:
- **Body horror and transformation:** the Bloom remakes living things: grafted limbs, skin-petal flowers, chests opened into flowers.
- **Surgical and medical imagery:** sutures, stitched skin, needles, scalpels, surgeons.
- **Pregnancy, birth and fertility imagery:** embryos and embryo buds, umbilical cords, seed pods carried like infants, a fertility goddess.
- **Cults and religious ritual:** a cult, shrines and rituals, priestesses.

In some content:
- **Disease and infection:** Symptoms, Poison, the Bloom spreading through bodies.
- **Implied human experimentation:** the Lost Expedition, shown and never told.
- **Insects:** moths, pollinators, a hive.
- **Clustered holes (trypophobia):** the Hive-Bear's honeycombed body.
- **Wounds, stylised:** Bleed, and wounds drawn as opened petals or cuts in skin. No blood effects or gore.
- **Mildly suggestive character designs:** fitted, low-cut clothes and full figures, the Tent-Walker's mouth. No nudity.
- **Self-sacrifice:** cards and choices that cost HP, including Sabina's Sacrifice and Self-Sacrifice debts, and Curses and Events that cost HP.

Left off until content brings them: blood and gore, and flashing lights (the stage only shakes the actor that's hit).

These will drive an intensity setting, deferred until content strictly needs it: today the game has no blood or gore, and nothing explicit beyond the Tent-Walker's suggestive look (owner, 19 Dec).

## UI and feel

The combat screen shows the party on the left, enemies on the right and a fanned hand at the bottom centre. Feel is judged by the owner playing it, never by an automated gate.

### Combat screen

- **Top left:** four portraits with ultimate gauges and Transcend state, and Domain resource counters for the Domains present. Statuses, and Threads as a counted badge, sit in the party bar under the HP and Shield bar, not on the portraits.
- **Party:** four full-body sprites on a diagonal from the bottom-left slot (front) to the top-right slot (back), drawn front-last so no one is hidden, with the shared HP and Shield bar under them, including incoming-damage, Safe and skull markers.
- **Top centre:** the run's relics. The Bloom clock lives on the map screen, not in combat.
- **Enemies:** right side, each with exact HP, Shield, intent and statuses.
- **Hand:** a fan of cards (see Cards) around a fixed centre. Covered cards still show their cost, owner and Domain down the left edge. Hover raises a card. Drag it up past the play line to arm it; release to cast, or pick a target for single-target cards. Drag back down, Escape or right-click cancels with nothing spent.
- **Click and keys:** every drag action also works by click and keyboard (number keys select, Enter confirms, Escape cancels).
- **Bottom corners:** Mana as current/max, the piles (draw, discard, Graveyard) and End Turn.
- **Combat log:** collapsed by default, filterable (All, Cards, Damage, Statuses & resources, Enemies), never a permanent panel.

### Cards

The layout is fixed, so every card reads the same way (owner, 28 Nov; the owner's local card mockup, not in the checkout, was the layout reference, and its art, ornaments and numbers are stand-ins).

- **Size:** 15 × 21 em, so the whole card scales from one font size.
- **Left column**, from the top, overlapping the art window's left edge: the cost gem; the owner's medallion, the same face crop as her ultimate ring; her name plate, the card's one owner label; the Domain sigil, so shape and not only colour says the Domain. Ownerless cards (Symptoms, Curses) carry a Bloom emblem in place of the medallion and "Party" on the plate.
- **Art window:** wide, across the top. It shows what the card does (an effect, a material, a motif), never a playable character; a loose prop motif is allowed. Its subject sits right of centre, clear of the column. Strike and Defense share one picture per Domain (eight in all); every Transcend, Flavour, reward and generated card has its own.
- **Title band:** the name, centred.
- **Category and target line:** the card's broad category on the left and who it hits on the right (Party for a card that acts for the party without a target), so the line is never half empty (owner, 28 Nov). Ownerless party cards are Symptoms and Curses, and Transcend cards are Transcends; otherwise a card that deals damage is an Attack, one that gains Shield is a Shield, and any other is a Skill. The category is a label only; no rule reads it.
- **Keywords** (Ritual, Exhaust, Retain, Fleeting) sit in deep gold, centred, at the foot of the rules.
- **Rules:** on solid parchment, with live numbers in colour. No text ever sits see-through over art. No rarity, no set code.
- **Cost:** a gem. A held Ritual's gem turns gold with a soft glow at its current cost, and the printed cost sits in a round badge at the gem's lower right, in the same serif, with a thin diagonal pink strike.
- **Frames:** one per Domain, built in the UI from generated ornament pieces (corners, a crest, side vines or other ornament fitting the Domain) around the fixed text areas, never one generated image of a whole card. The party's cards have a Bloom frame.
- **Transcend cards break the silhouette:** their frame adds a raised crest above the top edge in the Domain's own flavour. It overhangs outside the card's box, so card size, hand spacing, hover and hit areas never change (owner, 28 Nov).
- **Plain frames:** Options > Visual > Disable card frames keeps each card's coloured border and drops the ornament pieces and the Transcend crest, for a sleek modern card (owner, 28 Nov).
- **Formula:** selecting a card on a character's page (Roster or banner Inspect) opens its face with her numbers and its base formula, so outside combat the numbers and how they scale both read at once.
- **Portraits** are the only card art that must match a character exactly, so they are tight head-and-shoulders crops built for a circle.

### Readability hooks

- **Rituals:** the Ritual keyword at the foot of the card's rules; a held Ritual's cost gem turns gold at its current cost, with the printed cost struck in a badge (see Cards).
- **Previews:** card numbers, target highlights and the incoming-damage bar come from the same rules code that resolves the play.
- **Threads:** a badge at the left of the party's status row, "2 / 3", shown even at 0 while Aranea is fielded and filled at the cap; its tooltip gives what they add to Final Verdict now. A readied play that changes them shows the result ("2 → 1").
- **Pursuit target:** a crosshair on the plate of the enemy with the lowest HP, quiet until something is readied, and hidden when only one enemy is left. A readied card or open ultimate lights it on the enemy each Pursuit will really reach once the play has resolved, with the Final Verdict it brings. A crit is never shown in advance, and can change who that is.
- **Executions:** a readied play that will execute an enemy shows ☠ on its plate, whatever brings it about.
- **Enemy actions:** play one at a time and are never merged.

### Battlefield animation

Simple transforms are enough; they must never drift.

- **Idle:** every party and enemy sprite breathes with a slow scale and bob loop, offset per actor so they never move in unison.
- **Acting:** when a card is played, its owner's sprite jumps forward and returns. Enemies do the same on their action, toward the party. Hits play a short recoil on the target.
- **Home position:** each actor has a fixed home point. Every lunge is animated from home, not from wherever the sprite currently is.
- **Rapid play:** a new lunge cancels the one in flight and restarts from home, so fast card play never stacks offsets or walks a sprite across the screen.
- **Skipping:** there is no speed-up or skip control today. If one is added later, it must never skip or reorder game results.

### Menus

- **Main menu:** Expedition (Continue and New expedition when a run is saved), Trials, Roster, Banners (Character and Weapon), Inventory, Shop, Options and Exit down the left; Ducats and Purified Blooms top right (the Shop also shows Pollen); the profile level badge top left opens the profile page, which shows its stats and the level rewards to claim.
- **Inventory:** tabs for Currencies, Memories, Materials, Weapons and Special; every item shows with its count and what it is for, and the SSR Selector is used from its Special entry.
- **Options:** tabs for Profile (export, import, reset), Sound and Visual.
- **Profile Shop:** tabs for Character dupes, EXP and Materials.

### Accessibility

Accessibility options come when there is something real to make accessible, never to tick a box (owner, 16 Nov). Idles and animations are part of the game and no setting turns them off.

## Audio

The game has CC0 sound effects for cards, hits, ultimates and the interface, turned from engine events into cues (`docs/notes/audio.md`). Options' Sound tab sets the volume, mute, and five groups turned off one by one: interface, cards, combat, big moments and banners. There is no music yet; an OST is wanted once the owner finds a source. The next sound pick round is skipped for now, and footsteps (steps on the map) are dropped (owner, 24 Dec).

## Technical approach and build plan

Bloomdrawn is built in TypeScript as a browser-first game with a pure rules engine, by one continuous builder, with the owner playing and approving each milestone. The stack was chosen so the builder can compile, test, run and see the game in its own environment on every change.

### Stack

| Layer | Choice |
| --- | --- |
| Language | TypeScript, strict |
| Rules engine | Plain TypeScript functions in one folder; no framework, no browser APIs |
| Content | Typed TS data files validated with Zod — a broken reference is a compile error |
| UI, cards, hand, menus | React + Motion |
| Battlefield and VFX | PixiJS v8 inside the React page; React owns all input |
| Build | Vite, single package; one lint rule stops engine code importing UI |
| Tests | Vitest for rules; Playwright for smoke tests and screenshots |
| Saves | Plain versioned JSON in IndexedDB via idb-keyval, with export/import backups |
| Desktop | Electron, for Linux (AppImage) and Windows (portable `.exe`), on GitHub Releases (owner, 19 Dec; `docs/notes/desktop-wrapper.md`) |

### Engine rules

- **Deterministic.** The same state, seed and commands always give the same result. Every random roll uses a named, seeded stream, and gacha randomness is separate from run randomness.
- **Commands in, events out.** The UI sends a complete command; the engine accepts it with new state and ordered events, or rejects it with nothing changed.
- **One rules path.** Previews and resolution share the same code, and the UI never calculates damage, costs, targets or rewards itself.
- **No hardcoded content.** Characters, cards, enemies and tables are data; engine code reacts to effect types, never to a character's name.

### Working model

- **Planning:** one living PLAN.md (milestones, current task, "done when") and a short DECISIONS.md. A one-page design note only when a task has real unknowns.
- **Checks:** rules are proven by tests; feel is signed off by the owner playing it.
- **Hardening:** fixes real bugs found by tests or play; no open-ended audit loops.
- **Delegation:** pattern-copying chores (content entries, extra tests) may later go to cheaper models, mechanically blocked from editing tests.
- **Playable at all times:** every merge leaves the game buildable and playable.

### Milestones

Each milestone ends with the owner playing the build.

Playable first: a fight at M1, a winnable run at M4.

| Milestone | Scope |
| --- | --- |
| M0 Foundation | Project scaffold, rules engine skeleton, seeded RNG, save interface; PixiJS battlefield spike judged against Gloomdrawn |
| **M1 First fight (gate)** | Starter four against one enemy: full turn loop, all four Domain engines, drag and click hand; owner signs off feel |
| M2 Combat breadth | Enemy tiers and roles, launch statuses, Transcend, run-persistent ultimates, first relics |
| M3 The Labyrinth | Tiles, motifs, the temptation loop, fog of war, the Bloom clock, Shops, Camps and Symptoms |
| **M4 First winnable run (gate)** | Rewards, the Boss, banking, save and resume; owner wins, closes and resumes a full run |
| M5 Collection | Profile, levels, EXP bank, ascension, gacha and dupes; the four banner characters |
| M6 Depth and polish | Weapons, Trials, depth tiers, art pass, audio, balance |
| Later | Gear, more characters, authoring tool; an OST once the owner finds a source; skill levels (deferred, owner, 24 Dec) |

The two highlighted gates matter most: the hand must feel right at M1 before anything is built on it, and M4 is the first complete game.

## Open questions

These are deliberately undecided; each is settled before the milestone that needs it.

- [x] Decided (owner, 19 Dec): gear stays deferred to a later content release.
- [x] Decided as built (M3 signed off 23 Oct; scaling kept in M6.12, 6 Dec): the clock ticks per stage and each stage's effects, Fruiting's being Bloom nodes (owner, 20 Oct).
- [x] Decided as built (M3.6 signed off 22 Oct): using a Camp ticks the clock; passing it doesn't.
- [x] Decided (owner, 31 Oct): no power-band table; a depth's enemies are at its level, and the scaling is modelled.
- [x] Decided (owner, 19 Dec): the reward economy as built is accepted (pulls, EXP, materials and Ducats earned by runs, depth, ascensions, Trials and profile levels).
- [x] Decided (owner, 19 Dec): Anthe and Hester keep their names.
- [x] Decided (owner, 19 Dec): Shiori stays a name kept for a later character; nothing is built for her now.
- [x] Decided (owner, 19 Dec): the working names for Obols, pulls, profile money and item tiers are final: Purified Blooms (pulls), Ducats (money), Faint, Clear and Vivid Memories (EXP), Pollen (the shop currency from pulls and overflow), and Flesh Sac, Rapture Tendril, Spirit Shard and Unbound Badge (ascension materials); the SSR Selector (an SSR of choice, from profile levels 25 and 50).
- [x] Decided (owner, 19 Dec): the intensity setting is deferred until content strictly needs it.
- [x] Decided (owner, 19 Dec): the content warning list above, shown in `README.md`.
- [x] Decided: PixiJS for the battlefield, with React and Motion; the M0 spike checks feel only.
- [x] Decided (owner, 19 Dec): Electron, for Linux (AppImage) and Windows (portable `.exe`), uploaded to GitHub Releases, unsigned for the first release.
