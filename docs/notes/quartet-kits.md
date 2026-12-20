# Quartet kits: Rapture, Spirit and Unbound

Status: **joined the game 20 Dec** (art picked, feel check passed). **Approved by the owner, 20 Dec, with the art direction reset to conventionally attractive characters in their early 20s to mid 30s and Faustina's P5 changed from a cleanse to card draw.** Lian's and Beatrix's kits are approved as drafted. Faustina's redefined kit is approved around consuming Tentacles for Shield and Ultimate charge. Numbers are placeholders for the lab, and names marked (w) are working names. This note is ready for implementation in the live project and asks for no engine changes.

Flesh has its fourth (Naftita, 19 Dec). Rapture, Spirit and Unbound still have three, so none of their pure teams can be measured yet (`PLAN.md`, Later; owner, 12 Dec). This round closes the other three quartets, debuts the Sentinel, and gives Unbound its first dedicated damage dealer:

| | Domain | Role | Base stats (HP / Attack / Defense) | What she adds | Signature (main stat) (w) |
|---|---|---|---|---|---|
| **Faustina, the Candle-Keeper** (w) | Rapture | Support | 55 / 9 / 15 | Spends Tentacles for Shield and Ultimate charge; never adds Tentacles, potency or volleys | **Faustina's Sealed Door** (Defense) |
| **Lian, the Stele-Bearer** (w) | Spirit | Sentinel (the first) | 65 / 6 / 18 (proposed first Sentinel line) | A Defense-scaling Ritual wall who adds Essence and Shield; Spirit's first true front line | **Lian's Foundation Stele** (Defense) |
| **Beatrix, the Last Word** (w) | Unbound | Attacker | 50 / 15 / 9 | Hits Weak and Vulnerable harder, then cashes them out; Unbound's first Attacker | **Beatrix's Last Word** (Attack) |

Shiori stays reserved for a later character (owner, 19 Dec); none of these takes her name.

## Shared rules (as for the earlier rounds)

- **Strike and Defense:** 1 Mana; both charge their owner's ultimate by 10. Faustina uses the Support ratios (Strike 2.5 × Attack; Defense 2.25 × Defense); Lian uses the same ratios as the first Sentinel's placeholder; Beatrix uses the Attacker line (2.2 × Attack; 2.67 × Defense).
- **Transcend:** exhausts, charges its owner's ultimate by 35 and upgrades the ultimate for the combat.
- **Potential, P1–P5:** in the house order. P1 changes the passive, P2 is the shared stat rule (+10% HP, +3 Attack, +3 Defense), P3 changes a Flavour card, P4 the ultimate, and P5 is the capstone.

## Faustina, the Candle-Keeper (w) — Rapture, Support

A glamorous young priestess of the wax vigil who carries a chapel door as her shield. Rapture already leads the lab and has no shortage of Tentacle builders; Faustina is the opposite. She never adds Tentacles, potency, volleys or extra damage. She spends Tentacles — each one consumed is one fewer hit in every volley until more are grown — for Shield and Ultimate charge. She is the first Rapture card that asks whether to spend the engine, not just how fast to grow it, and Rapture's first pure Support.

### The kit

| | Cost | Text |
|---|---|---|
| **Passive: Wax Seal** (w) | — | Whenever you consume a Tentacle, gain Shield equal to 0.5 × Defense for each Tentacle consumed and charge her ultimate by 10 for each Tentacle consumed. |
| **Strike** | 1 | Deal 2.5 × Attack damage. |
| **Defense** | 1 | Gain 2.25 × Defense Shield. |
| **A: Candlemas** (w) | 2 | Gain 1.5 × Defense Shield. Consume 1 Tentacle: gain 1.5 × Defense Shield more. |
| **B: Sealed Procession** (w) | 2 | Gain 1 × Defense Shield. Draw 1 card. Consume 1 Tentacle: gain 1 × Defense Shield more and draw 1 more card. |
| **Transcend: The Door Is Barred** (w) | 4 | Gain 3 × Defense Shield. Consume 2 Tentacles: gain 2 × Defense Shield more and draw 2 cards. Transcend. |
| **Ultimate: Candlemas Vigil** (w) | — | Gain 2 × Defense Shield. For the rest of combat, at the start of each turn, gain 0.75 × Defense Shield. This stacks each time it is fired. |
| Transcended | — | Gain 2 × Defense Shield. For the rest of combat, at the start of each turn, gain 1 × Defense Shield. This stacks each time it is fired. |
| Reward: **Tallow Light** (w) | 1 | Gain 1 × Defense Shield. Consume 1 Tentacle: gain 1 × Defense Shield more and draw 1 card. |
| Reward: **Seven Wicks** (w) | 2 | Gain 2 × Defense Shield. Draw 1 card. |

**Why these numbers.** At 15 Defense, every Tentacle consumed through Wax Seal pays 0.5 × Defense as Shield and 10 Ultimate charge. With one Tentacle spent, Candlemas is 3.5 × Defense Shield and 10 charge for 2 Mana (1.5 × base, 1.5 × bonus, 0.5 × Wax Seal); The Door Is Barred with two spent is 6 × Defense Shield, 2 cards and 20 charge beside its 35 Transcend charge; Tallow Light with one spent is 2.5 × Defense Shield, 1 card and 10 charge for 1 Mana. Without Tentacles, every card still resolves its base effect. The ultimate is pure defence and never touches Tentacles.

**The trade.** Consuming a Tentacle lowers the count for every later end-of-turn volley, so the Shield and charge are paid for with damage. Because nothing in her kit grows Tentacles or scales off the current count, the only feedback between her and Rapture's engine is negative: each consume takes hits out of the volley until more are grown. The lab question is therefore not whether she snowballs Rapture, but whether spending Tentacles for Shield and charge actually helps the pure quartet or is a trap; watch turns to win, HP lost and how often the lab player chooses to consume.

**Potential:**

- **P1:** Wax Seal gives 0.75 × Defense per Tentacle consumed, up from 0.5 × Defense.
- **P2:** shared stats.
- **P3:** Candlemas costs 1.
- **P4:** Candlemas Vigil's lasting Shield is 0.25 × Defense higher (0.75 × base and 1 × Transcended become 1 × base and 1.25 × Transcended).
- **P5:** Whenever you consume 2 or more Tentacles at once, draw 1 card.

**Signature: Faustina's Sealed Door (w)** — SSR, main stat Defense (30, placeholder).
- Whenever the wielder consumes a Tentacle, the party gains Shield equal to 50% of the wielder's Defense for each Tentacle consumed (+0); 75% at +5.
- It names consuming a Tentacle and Defense, not a card. Any character who consumes Tentacles can carry it; for now only Faustina's cards do.

**What it needs:** no engine changes.
- **Consumes:** `ifConsume` already spends any named resource, so `ifConsume('tentacles', 1 | 2, ...)` works on the shared Rapture pool. A branch that cannot resolve consumes nothing, and the card's base effect still resolves.
- **Wax Seal and the signature:** trigger on `resourceConsumed`, filtered to `source: 'self'` and `resource: 'tentacles'`, and read the amount consumed with `eventAmount()`. Wax Seal does `gainShield(mul(0.5, stat('defense'), eventAmount()))` and `chargeUltimate(mul(10, eventAmount()))`; the signature adds `gainShield(mul(0.5 * p, stat('defense'), eventAmount()))`.
- **P5:** the same `resourceConsumed` trigger with `when(gte(eventAmount(), 2), [draw(1)])`. The Door Is Barred is the two-Tentacle consume in the base kit (so it also draws 1 from P5); future big consumes earn the draw too.
- **Candlemas Vigil:** a hidden counter (as Naftita's lasting Mana uses) raised by 1 on each firing, and a `turnStart` trigger that gains `rate × Defense × counter` Shield while the counter is above 0. Base rate 0.75, Transcended 1, P4 adds 0.25.
- **No zero-Shield edge:** Wax Seal triggers only on an actual consume, so there is no empty-gain case to wake anything for free.

### The look

- **Pitch:** 27. The warm, magnetic heart of the vigil and the glamorous hostess of a midnight chapel: confident, welcoming and faintly mischievous. She is the door that decides who comes in.
- **Face and hair:** deep umber skin with a warm glow, honey-gold eyes with green-gold winged liner, full lips in an easy, knowing smile, defined cheekbones. Her long dark brown-black curls tumble loose past her waist, with nothing on her head and no wax in her hair (owner, 20 Dec: the candle crown and the wax at her temple are gone); gold drop earrings catch the candlelight.
- **Figure:** tall and voluptuous, an hourglass with a full bust, cinched waist, rounded hips and long legs.
- **Clothing:** an off-shoulder bruise-violet velvet gown with a draped sweetheart neckline over a fitted, brass-boned corset bodice and long draped off-shoulder sleeves. A candle-wax ivory stole embroidered with small green-gold eyes drapes from one shoulder, its hem stiff with wax. The skirt hugs her hips and flows into a high slit that shows one long leg and a gold anklet; worn brass jewellery completes the look.
- **Silhouette and pose:** one hip cocked, weight on her back leg, bare shoulders and collarbones turned toward the viewer. Her massive chapel door is carried to her left side and planted like a tower shield, framing her figure rather than hiding it: one flat, symmetrical slab of dark oak planks, a tall rectangle with straight sides and a round arched top, three iron bands, curling chalk sigils, a little ivory wax dripping from its top edge (owner, 20 Dec: the first door came out misshapen). Four smooth blush-pink tentacles rise from behind its top edge, each tip curled around a short lit candle with a green-gold flame. Her right hand holds a long brass candle-snuffer staff.
- **Colours:** bruise violet, candle-wax ivory, sickly green-gold, deep umber, worn brass.
- **Bloom relationship:** ordinary Rapture devotion; the Bloom shows through the tentacles and the eye embroidery, not through anything growing on her skin.
- **Never:** anything from the sea; extra figures; legible writing or sigils that read as letters; a heavy shapeless robe that hides her figure.

**Sprite brief (for `art/briefs/faustina.txt`):** Facing right: body and face turned toward the right edge of the image. A gorgeous, voluptuous young woman of 27, a candle-keeper with deep umber skin, honey-gold eyes with green-gold winged liner, full lips curved in a confident, welcoming smile, and long dark brown-black curls tumbling past her waist. Her hair is loose and clean, with gold drop earrings; nothing on her head, no candles or wax on her head or in her hair. She wears an off-shoulder bruise-violet velvet gown with a draped sweetheart neckline over a fitted brass-boned corset bodice and long draped off-shoulder sleeves, and a hip-hugging skirt that flows into a high slit showing one long leg with a gold anklet; a candle-wax ivory stole embroidered with small green-gold eyes drapes from one shoulder, its hem stiff with wax. She stands with one hip cocked, carrying a massive chapel door at her left side like a tower shield, planted upright on its bottom edge. The door is one flat, rigid, symmetrical slab: a tall rectangle of straight vertical dark oak planks with perfectly straight parallel sides, a square bottom edge and a smooth round arch at the top, as tall as her shoulder, crossed by three straight horizontal iron bands with a round iron ring handle, its planks chalked with curling white sigils, a little thick ivory wax dripping from its top edge. Four smooth blush-pink tentacles rise from behind the door's top edge, each tip curled around a short lit candle with a soft green-gold flame. Her right hand holds a long brass candle-snuffer staff. Bruise violet, candle-wax ivory and green-gold palette, soft candlelight, no sea motifs.

**Signature icon brief (for `art/briefs/sealed-door.txt`, rewritten from the picked sprite with `--like`):** Faustina's sealed chapel door, drawn alone as one object: a small arched door of dark iron-bound oak, whole, seen at a three-quarter angle, thick candle-wax ivory wax poured over its top and down its panels, curling chalk-white sigils on the wood, a round brass keyhole at its centre with one smooth blush-pink tentacle tip curling out through it, and a single short ivory candle on its lintel with a soft green-gold flame. No hand, no person, no writing.

**Card-art subjects (no playable character in any of them):**
- **Candlemas:** three fat ivory candles in a brass dish on a stone threshold, their wax running into one smooth blush-pink tentacle tip pressed into it, a soft green-gold flame above.
- **Sealed Procession:** a tall oak door seen at an angle, thick ivory wax sealing its seams, a smooth blush-pink tentacle half sunk in the wax across the threshold, and a row of small lit candles marching along the door's top, chalk sigils on the panels.
- **The Door Is Barred:** a heavy iron-bound door slammed shut, thick wax sealing the jamb, two smooth blush-pink tentacles pressed into the wax across the panels like living bars, two curled sheets of blank parchment pinned under the wax.
- **Candlemas Vigil:** a ring of tall ivory candles around a chapel door, a low dome of soft green-gold candlelight between them, wax flowing across the floor in slow streams.
- **Tallow Light:** one stubby tallow candle in a brass cup, its melted wax curling toward a smooth blush-pink tentacle tip, a soft green-gold flame and one blank parchment slip caught in the wax.
- **Seven Wicks:** seven burning ivory candles fanned like a round buckler, their wax joined into a shield-shaped pool, one blank parchment slip tucked under its rim.

## Lian, the Stele-Bearer (w) — Spirit, Sentinel (the first)

Spirit's fourth is the first Sentinel: a temple gatekeeper modelled on the Bixi, the dragon-turtle of Chinese myth that carries stone steles. She holds the line with a slab of black basalt and turns Rituals into Shield. Her Attack is low by design, and her damage cards do not use it: Stele Fall and The Mountain Answers scale with her Defense, the stat a Sentinel grows hardest. Kit direction approved 20 Dec.

### The kit

| | Cost | Text |
|---|---|---|
| **Passive: Foundation** (w) | — | When you play a Ritual, gain Shield equal to 0.75 × Defense. |
| **Strike** | 1 | Deal 2.5 × Attack damage. |
| **Defense** | 1 | Gain 2.25 × Defense Shield. |
| **A: Stele Fall** (w) (Ritual) | 4 | Deal Defense × (0.5 + Essence) damage to all enemies. |
| **B: Stone Chant** (w) | 2 | Gain 2 Essence. Gain 0.5 × Defense Shield. |
| **Transcend: The Gate Stands** (w) | 4 | Gain 3 Essence. Gain 2 × Defense Shield. Transcend. |
| **Ultimate: The Mountain Answers** (w) | — | Deal Defense × (1 + 0.5 × Essence) damage to all enemies. Gain 1 × Defense Shield. Consumes nothing. |
| Transcended | — | Deal Defense × (1 + 0.75 × Essence) damage to all enemies. Gain 2 × Defense Shield. Consumes nothing. |
| Reward: **Chisel Mark** (w) | 1 | Gain 1 Essence. Gain 0.75 × Defense Shield. |
| Reward: **Falling Slab** (w) (Ritual) | 2 | Deal Defense × (1 + Essence) damage to an enemy. |

**Why these numbers.** The base stats 65 HP, 6 Attack and 18 Defense are the proposed first Sentinel line (Support is 55 / 9 / 15; Attacker 50 / 15 / 9). At 18 Defense, Foundation gives 13 Shield each Ritual; at level 40 a Sentinel's Defense grows ×9, so the same cards carry her. Stele Fall is a 4-cost Ritual that is weak at 0 Essence (9 damage) and worth holding: at 10 Essence it deals 189 at level 1, against Kibane's Foxfire Rite at 312 for 5 Mana. The Mountain Answers does not spend the shared Essence, so firing it does not disarm Kibane or Anthe. She starts with no Essence of her own, which follows the owner's rule that starting Essence comes from a Spirit character's passive; Stone Chant and Chisel Mark are how she begins.

**Why a Defense-scaling Ritual.** Spirit's Rituals scale with Attack and Essence; a Sentinel's Attack is her worst stat, so an Attack-scaling Ritual would make the role a tax. Scaling with Defense makes the Sentinel line matter and gives Spirit a damage card no other Domain can copy. It is Spirit's approved exception to Attack-based Ritual damage.

**Potential:**

- **P1:** Foundation gives 1 × Defense Shield, up from 0.75 × Defense.
- **P2:** shared stats.
- **P3:** Stele Fall costs 3.
- **P4:** The Mountain Answers deals +0.25 × Defense per Essence: 0.75 × Defense per Essence at base and 1 × Defense per Essence when Transcended.
- **P5:** When you play a Ritual, also gain 1 Essence.

**Signature: Lian's Foundation Stele (w)** — SSR, main stat Defense (30, placeholder).
- The first time each turn the wielder gains Shield, deal damage equal to 50% of the wielder's Defense to all enemies (+0); 75% at +5.
- It names Shield and Defense, not a card, so any Shield card wakes it. For Lian every Ritual does; Marguerite, Hester and Faustina can use it too.

**What it needs:** no engine changes. Foundation is a `cardPlayed` trigger filtered to Ritual cards (her own; `source: 'self'`), and the P5 version adds `gainResource('essence', 1)` after the Shield.

### The look

- **Pitch:** 28. A poised, strikingly beautiful shrine guardian modelled on the Bixi, the dragon-turtle stele-bearer: cool, quietly playful and graceful, with a strength that reads in her stance rather than in bulk.
- **Face and hair:** East Asian-inspired features, a sharp lovely face, amber-gold eyes and a soft, confident half-smile; a few fine dark scales at her temples and cheekbones. Her very long jet-black hair is gathered into a high, voluminous ponytail that falls to her hips, pinned with an antique-gold cloud-scroll hairpin, with small gold earrings.
- **Figure:** tall, statuesque and athletic, an hourglass with long legs, toned bare shoulders and arms, and a defined waist.
- **Clothing:** a sleeveless ash-grey halter-wrap bodice with a deep V neckline edged in antique gold, leaving her shoulders, arms and back bare; a wide smoke-lavender sash cinched at the waist with a long trailing end; a long asymmetric open ash-grey skirt with flowing hip panels, high slits and antique-gold cloud-scroll embroidery along the hems. An antique-gold collar of overlapping leaf-shaped plates rests on her collarbones; heavy dark wooden prayer beads loop around her left wrist; a ridged tortoiseshell pauldron and guard cover her left shoulder and forearm; dark scale plates cover her shins; dark strappy sandals with gold anklets; a thick scaled dragon-turtle tail curls behind her feet.
- **Silhouette and pose:** tall and open, with one hand resting on a towering rectangular stele of black basalt planted at her side, clear of her body. The stone is carved all over with raised antique-gold cloud scrolls, has chipped corners, and is topped with a small soft pale-gold flame; a small bronze lantern with a pale-gold flame hangs from her sash.
- **Colours:** ash grey, smoke lavender, antique gold, black basalt, pale-gold flame.
- **Bloom relationship:** Spirit-loose. No flowers or vines grow on her; the only flame is the pale-gold fire on the stele and in her lantern.
- **Never:** legible writing carved on the stele; an animal head; glitter or crystal glow; heavy shapeless robes or bulky armour that hides her figure.

**Sprite brief (for `art/briefs/lian.txt`):** Facing right: body and face turned toward the right edge of the image. A tall, statuesque, athletic young woman of 28, a temple gatekeeper modelled on the Bixi, the dragon-turtle stele-bearer of Chinese myth, with a beautiful human face, amber-gold eyes, a calm confident half-smile and a few fine dark scales at her temples and cheekbones. Her very long jet-black hair is gathered into a high, voluminous ponytail that falls to her hips, pinned with an antique-gold cloud-scroll hairpin, with small gold earrings. She wears a sleeveless ash-grey halter-wrap bodice with a deep V neckline edged in antique gold, leaving her toned shoulders, arms and back bare; a wide smoke-lavender sash cinched at her waist with a long trailing end; and a long asymmetric open ash-grey skirt with flowing hip panels, high slits and antique-gold cloud-scroll embroidery along the hems. An antique-gold collar of overlapping leaf-shaped plates rests on her collarbones, heavy dark wooden prayer beads loop around her left wrist, a ridged tortoiseshell pauldron and guard cover her left shoulder and forearm, dark scale plates cover her shins, and a thick scaled dragon-turtle tail curls behind her feet; dark strappy sandals with gold anklets. One hand rests on a towering rectangular stele of black basalt planted beside her, as tall as she is, carved all over with raised antique-gold cloud scrolls and topped with a small soft pale-gold flame; the stone has chipped corners. A small bronze lantern with a soft pale-gold flame hangs from her sash. Ash grey, smoke lavender, antique gold and black basalt palette. Nothing written on the stele, no animal head, no flowers or vines.

**Signature icon brief (for `art/briefs/foundation-stele.txt`, rewritten from the picked sprite with `--like`):** Lian's foundation stele, drawn alone as one object: a tall rectangular slab of black basalt planted upright, whole, seen at a three-quarter angle, chipped corners, carved all over with raised antique-gold cloud scrolls, a small soft pale-gold flame above its crown, and a band of worn tortoiseshell pattern around its base. No writing, no hand, no person.

**Card-art subjects (no playable character in any of them):**
- **Stele Fall:** a massive black basalt slab carved with gold cloud scrolls falling edge-down, cracked flagstones below, dust and a trailing pale-gold flame above it.
- **Stone Chant:** a steel chisel and a round river stone on a bed of gold-leaf shavings, dark wooden prayer beads looped around them, soft pale-gold motes drifting upward.
- **The Gate Stands:** a towering black basalt stele planted in a stone threshold, its gold scrolls and crown flame alight, a stream of pale-gold fire running down its carved lines, the slab unbroken.
- **The Mountain Answers:** a mountain-shaped mass of black basalt split by a pillar of soft pale-gold fire, gold scrolls lit along the fracture, stone shards hanging around it.
- **Chisel Mark:** a chisel wedged into a block of black stone, a fresh groove inlaid with gold leaf, a small pale-gold flame at the cut, one wooden prayer bead beside it.
- **Falling Slab:** a smaller black basalt slab tumbling downward, its gold scrolls broken, a pale-gold trail above it.

## Beatrix, the Last Word (w) — Unbound, Attacker

Unbound's three are all Support: Leonora pays the bills, Hester sets the snare, Marguerite patches the wounded. Beatrix is the one who closes the account. She marks an enemy with Weak and Vulnerable, then hits it far harder than anyone else can. She is the fourth Unbound and its first dedicated Attacker. Kit direction approved 20 Dec.

### The kit

| | Cost | Text |
|---|---|---|
| **Passive: Verdict** (w) | — | Her cards deal 30% more damage to enemies with Weak or Vulnerable. |
| **Strike** | 1 | Deal 2.2 × Attack damage. |
| **Defense** | 1 | Gain 2.67 × Defense Shield. |
| **A: Indictment** (w) | 2 | Apply 1 Weak. Apply 1 Vulnerable. Deal 1.2 × Attack damage. |
| **B: Reckoning** (w) | 2 | Deal 1.8 × Attack damage, plus 0.4 × Attack for each Weak and Vulnerable on the enemy. |
| **Transcend: The Verdict Is In** (w) | 3 | Apply 2 Weak and 2 Vulnerable to an enemy. Draw 2 cards. Transcend. |
| **Ultimate: Last Word** (w) | — | Deal 3 × Attack damage, plus 1.5 × Attack for each Weak and Vulnerable on the enemy. |
| Transcended | — | Deal 4 × Attack damage, plus 2 × Attack for each Weak and Vulnerable on the enemy. |
| Reward: **Keen Retort** (w) | 1 | Deal 1.2 × Attack damage. Draw 1 card. |
| Reward: **Closing Argument** (w) | 2 | Deal 1.4 × Attack damage to all enemies. |

**Why these numbers.** Indictment applies its Weak and Vulnerable before its damage, so the same card gets Verdict's 30%. Reckoning and Last Word count the enemy's stacks with `targetStacks(weak)` and `targetStacks(vulnerable)`, so the preview numbers move live as Hester or Beatrix adds more. At 15 Attack, Last Word against an enemy with 2 Weak and 2 Vulnerable is 3 × 15 + 4 × 1.5 × 15 = 135 before Verdict and crits; that is her boss button. Outside those conditions her cards are plain Attacker cards, which is the check the lab needs to run.

**Potential:**

- **P1:** Verdict deals 45% more damage, up from 30%.
- **P2:** shared stats.
- **P3:** Reckoning costs 1.
- **P4:** Last Word deals +1 × Attack (4× + 1.5× each; Transcended 5× + 2× each).
- **P5:** Verdict also applies to enemies with Bleed or Poison.

**Signature: Beatrix's Last Word (w)** — SSR, main stat Attack (30, placeholder).
- The wielder's cards deal 15% more damage to enemies with Weak or Vulnerable (+0); 22.5% at +5.
- The first time each turn the wielder defeats an enemy, gain 1 Mana. The Mana stays 1 at every reinforcement step; the damage share scales.
- It stacks with Beatrix's own Verdict (+45% at P0 with the signature), which is intended. Hester gets the damage bonus and the kill refund from it too.

**What it needs:** no engine changes. Verdict is an outgoing damage modifier with `targetHas: [weak, vulnerable]`; the P5 version adds Bleed and Poison to that list. Last Word and Reckoning use `targetStacks` on the chosen enemy. The signature uses an `enemyDefeated` trigger once a turn.

### The look

- **Pitch:** 27. A sharp, glamorous young woman with a dangerous, playful smirk — the executioner everyone remembers, and the one who enjoys delivering the final word.
- **Face and hair:** warm ivory skin, sharp cheekbones, steel-blue eyes with dark winged liner, cinnabar-red lips curved in a confident smirk and a small beauty mark under one eye. Her long raven-black hair has one ivory-white streak and is swept into a sleek, high ponytail that falls past her waist, tied with a cinnabar ribbon; a loose strand frames her face.
- **Figure:** tall and long-legged, a curvy hourglass with a full bust, narrow waist and shapely hips.
- **Clothing:** a tailored charcoal-black leather corset-bodice, laced up the front, with a high standing collar and an open neckline and worn brass buttons. An ivory shoulder capelet covers her right shoulder; a short flared charcoal skirt with a high-low hem lined in cinnabar is cinched by a cinnabar sash. Thigh-high black leather boots with brass buckles; a single closed ivory flower bud pinned at her throat; a ring of heavy iron keys and a small brass seal-stamp case at her belt.
- **Silhouette and pose:** hip cocked, shoulders turned, sword resting on her right shoulder and angled behind her so her figure reads clearly. The sword is a huge square-tipped headsman's blade, its wide steel flat stamped near the hilt with a round brass seal medallion, the long grip wrapped in charcoal leather and bound with a cinnabar-red ribbon.
- **Colours:** charcoal black, bone ivory, cinnabar red, worn brass, cold steel.
- **Bloom relationship:** Unbound-optional. One closed bud at the collar, nothing growing from her skin, no vines or extra flowers.
- **Never:** anything celestial; legible letters on the seal, keys or sword; a second blade; a long heavy coat that hides the corset and skirt.

**Sprite brief (for `art/briefs/beatrix.txt`):** Facing right: body and face turned toward the right edge of the image. A tall, long-legged, glamorous young woman of 27 with warm ivory skin, sharp cheekbones, steel-blue eyes with dark winged liner, cinnabar-red lips curved in a confident smirk and a small beauty mark under one eye. Her long raven-black hair, with one ivory-white streak, is swept into a sleek high ponytail that falls past her waist, tied with a cinnabar ribbon, with a loose strand framing her face. She wears a tailored charcoal-black leather corset-bodice laced up the front, with a high standing collar and an open neckline, an ivory shoulder capelet over her right shoulder with worn brass buttons, and a short flared charcoal skirt with a high-low hem lined in cinnabar, cinched by a cinnabar sash; thigh-high black leather boots with brass buckles; and a single closed ivory flower bud pinned at her throat. A ring of heavy iron keys and a small brass seal-stamp case hang from her belt. She rests a huge square-tipped headsman's sword on her right shoulder, angled behind her, its wide steel blade marked near the hilt with a round stamped brass seal medallion, its long grip wrapped in dark leather and bound with a cinnabar-red ribbon. Charcoal black, bone ivory and cinnabar red palette with worn brass and cold steel, grounded and worldly, no sky motifs, no vines or extra flowers.

**Signature icon brief (for `art/briefs/last-word.txt`, rewritten from the picked sprite with `--like`):** Beatrix's headsman's sword, drawn alone as one object and nothing else: a heavy square-tipped sword, whole, seen at a three-quarter angle, broad dark steel blade, a round antique-brass seal medallion stamped into the flat near the crossguard, a plain iron crossguard, a long grip wrapped in charcoal leather and bound with a cinnabar-red ribbon that curls near the pommel. No hand, no person, no writing or letters.

**Card-art subjects (no playable character in any of them):**
- **Indictment:** a heavy iron seal-stamp coming down on red wax over a folded writ, cracks spreading through the wax, a hooked blade behind it catching dusk light.
- **Reckoning:** a dark ledger open on a table, its pages covered in tally-knot marks, a broad steel executioner's blade laid across it, a cinnabar ribbon tied around the hilt.
- **The Verdict Is In:** a brass seal-stamp pressed into red wax on a folded writ, a heavy sword point driven through wax and paper, two dark cords snapped at their ends.
- **Last Word:** a huge square-tipped headsman's sword driven down through a broken red wax seal, the round brass medallion on its blade catching the light, cinnabar ribbon coiling down to a single closed ivory bud at its base.
- **Keen Retort:** a round brass seal-stamp spinning away from a struck iron blade, a fresh crack in its red wax, a torn strip of parchment in the air.
- **Closing Argument:** two square-tipped executioner's swords crossed over a thick closed ledger, a broken red wax seal between them, cinnabar ribbon binding both grips.

## What the three quartets become

Not lab results; these are the reads to test first.

- **Rapture (Agathe, Isadora, Perpetua, Faustina):** two Hybrids, an Attacker and a Support. Faustina cannot raise Rapture's damage ceiling; she trades Tentacle count for Shield and Ultimate charge. The lab question is whether that trade helps the pure quartet or is a trap: watch turns to win and HP lost with and without her consumes, and whether the lasting Shield from Candlemas Vigil (0.75–1.25 × Defense a turn per firing) makes the strongest Domain too hard to kill. The Average depth 45–50 win rate is the number to watch.
- **Spirit (Anthe, Kibane, Yue, Lian):** one of each role. Lian's Shield-per-Ritual and Yue's healing cover the turns Anthe and Kibane spend holding; Lian's Essence and Stele Fall give the Domain a second way to convert a long fight into damage. Her lack of starting Essence is the lever to watch.
- **Unbound (Leonora, Hester, Marguerite, Beatrix):** three Supports and an Attacker. Beatrix gives the pure team a finisher, and Hester's Weak and Vulnerable become damage rather than only defence. At P5 she also carries Flesh's Bleed and Poison, so she is a plausible splash finisher in Flesh + Unbound.
- **Flesh** is unchanged. The four pure teams can now be measured side by side.

## Build order for the live project

1. **Build content only.** Add the three kits, their Potential variants and the three signatures. No engine changes are expected; the engine pieces they rely on already exist (`ifConsume` on any resource, `resourceConsumed`, `eventAmount()`, `targetStacks`, `targetHas`, `enemyDefeated`, hidden counters). Write kit scenarios and content validation tests as for earlier rounds.
2. **Run the lab before feel.** Pure-Domain teams, each new character's 3:1 placements, and the usual whole-run targets. Tune numbers from the curves, not from this note. For Faustina, measure a consume-aware player as well as the default survival-first one; for Lian, check the first Sentinel line and the Defense-scaling Rituals; for Beatrix, check her damage when Weak and Vulnerable fall off.
3. **Art after the kits are built.** The sprite briefs above are ready for `art/briefs/`. Generate sprites with a Domain-mate as `--ref` (`agathe.png` for Faustina, `anthe.png` or `yue.png` for Lian, `hester.png` or `leonora.png` for Beatrix); the owner picks. Then rewrite the weapon-icon briefs from the picked sprites and generate with `--like`, do portraits with `--like`, and card art with the card-subject lines above. The look sections in this note are the design source of truth; keep the ages (27, 28, 27), the attractive silhouettes and the garment counts through every later asset.
4. **Join only after the owner's pick and feel check.** Add the characters to the roster and character banner pool, and their signatures to the weapon pool, once the owner has signed off art and playtest feel.

## Settled in this review

- **Three fourths:** Faustina (Rapture, Support), Lian (Spirit, Sentinel, the first Sentinel) and Beatrix (Unbound, Attacker); Shiori remains reserved.
- **Lian and Beatrix:** kit directions approved as drafted, including Lian's 65 / 6 / 18 placeholder line and Defense-scaling Rituals, and Beatrix's Weak/Vulnerable payoff and P5 splash into Bleed and Poison.
- **Faustina:** consumes Tentacles for Shield and Ultimate charge; she never adds Tentacles, potency, volleys or extra damage. Candlemas Vigil is a purely defensive ultimate. Her P5 is card draw (1 card whenever she consumes 2 or more Tentacles at once), not a cleanse.
- **Signatures:** main stats Defense (Faustina), Defense (Lian) and Attack (Beatrix); Beatrix's signature stacks with her Verdict as intended.
- **Art direction:** all three are conventionally attractive young women in the early 20s to mid 30s range: Faustina 27 (warm, voluptuous, umber skin, dark curls, off-shoulder violet gown), Lian 28 (poised, statuesque and athletic, long black ponytail, ash-grey halter and flowing panels), Beatrix 27 (sharp, glamorous, raven hair with an ivory streak, charcoal corset, ivory capelet, thigh-high boots). The props, palettes and Domain motifs are unchanged.

Left for the owner's playtest and the lab: the numbers, the working names and titles, the final art picks, and whether the lab's simple player spends Tentacles well enough for Faustina to earn her slot in the pure Rapture quartet.

## Built (builder, 20 Dec)

All three kits and their Potential levels were built in `src/content/upcoming/` and moved at the join (20 Dec) into `src/content/characters/`, their signatures into `src/content/weapons/signatures.ts`, with scenario tests in `src/content/scenarios/quartet.test.ts`. Two things the note didn't foresee:

- **Last Word needed an aimed ultimate.** Ultimates had no target, so "the Weak and Vulnerable on the enemy" had nothing to read. An ultimate can now aim at an enemy (`target: 'chosenEnemy'`); its panel lists the living enemies; the arrows, or a click on an enemy or its nameplate (owner, 20 Dec), choose one, and the chosen enemy's plate shows the damage. The lab aims it at the first living enemy, as it aims cards. Its feel is the owner's to judge.
- **Verdict covers Last Word too.** The note's Last Word sums are "before Verdict", so Verdict is written as her damage, not only her cards' ("She deals 30% more damage…"). Her signature's 15% stays on her cards, as written.

## Lab results (20 Dec; report only, no balance pass)

`npm run lab:run -- --seeds 16 --depths 1,11,21,31,40,45,50 --quartet` (whole runs, 16 boards a team a depth) and `npm run lab:depth -- --only encounters --quartet --depths 1,11,21,31,40,50 --encounter-seeds 6 --teams <team>` (each band's encounters, 6 seeds). Average is P0 with no weapons; Strong is P2 with signatures at +0. The lab player blocks shown damage first, fires a ready ultimate first and plays the Transcend early.

**Pure teams, whole runs won (Depths 1–40 mean · Depth 45 · Depth 50):**

| Team | Average | Strong |
|---|---|---|
| Pure Flesh (Maelia, Virelle, Ottilie, Naftita) | 94% · 19% · 0% | 100% · 100% · 100% |
| Pure Rapture (Agathe, Isadora, Perpetua, Faustina) | 99% · 44% · 13% | 100% · 94% · 56% |
| Pure Rapture, Faustina's Tentacles never spent | 94% · 31% · 0% | 100% · 100% · 81% |
| Pure Spirit (Anthe, Kibane, Yue, Lian) | 100% · 25% · 6% | 100% · 100% · 94% |
| Pure Unbound (Leonora, Hester, Marguerite, Beatrix) | **5%** · 0% · 0% | 84% · 0% · 0% |

Targets at a depth equal to party level: Average 60–80%, Strong 90%+; at 45–50, Strong about 60% and Average 5–15%.

**Pure teams in real encounters, Average build, Depths 1–40 (turns to win · HP lost):**

| Team | Elite (target 5–6 · 15–25%) | Boss (target 10–12 · 30–50%) |
|---|---|---|
| Pure Flesh | 4.2–4.8 · 14–21% | 10.6–11.2 · 21–41%, 1–2 of 6–12 lost |
| Pure Rapture | 6.0–6.8 · 13–23% | 9.8–10.6 · 5–7% |
| Pure Rapture, Tentacles never spent | 4.6–4.9 · 32–40% | 7.7–8.2 · 14–24% |
| Pure Spirit | 4.1–4.2 · 10–16% | 7.2–7.8 · 12–13% |
| Pure Unbound | 12.1–14.4 · 25–44% | every Boss fight lost |

**The 3:1 teams, whole runs won, Depths 1–40 mean (Depth 45), averaged over the six flex fourths:**

| Domain's pair + | Average | Strong |
|---|---|---|
| Rapture: Perpetua / **Faustina** | 92% (21%) / **94% (32%)** | 100% (99%) / **100% (96%)**; Depth 50 80% / **43%** |
| Spirit: Yue / **Lian** | 80% (10%) / **89% (33%)** | 100% (100%) / **100% (97%)**; Depth 50 56% / **60%** |
| Unbound: Marguerite / **Beatrix** | 79% (17%) / **58% (7%)** | 99% (74%) / **95% (60%)**; Depth 50 25% / **14%** |

**What the numbers say:**

- **Faustina's trade is real, and not a trap.** Spending Tentacles makes Pure Rapture slower (elites 6.0–6.8 turns against 4.6–4.9 when kept; Bosses 9.8–10.6 against 7.7–8.2) but it loses far less HP (Bosses 5–7% against 14–24%). It fires more ultimates on the Average build: 1.2–1.4 an elite fight against 0.3–0.6. It wins more on Average and less on Strong at Depth 50 (56% against 81%). In 3:1 teams she wins about as often as Perpetua with no healing at all. Pure Rapture's Boss HP loss of 5–7% is far under the 30–50% target: Candlemas Vigil's lasting Shield makes the strongest Domain hard to hurt, which the note asked to watch.
- **Lian works as the first Sentinel.** Spirit's 3:1 teams win more with her than with Yue on Average (89% against 80%; 33% against 10% at Depth 45). Pure Spirit wins every run to Depth 40 on Average and 94% at Depth 50 on Strong, the best pure team after Flesh. In a probe against a dummy she does about a tenth of Pure Spirit's damage; Kibane carries it.
- **Unbound is the outlier.** Pure Unbound wins 5% of Average runs and never beats a Boss on Average; its elites take 12–14 turns against a 5–6 target. Beatrix's kit works (she does about 60% of the team's damage in a dummy probe), but with three Supports the team does about a fifth of Pure Rapture's damage and a tenth of Pure Spirit's. Her 3:1 teams also win less than Marguerite's (58% against 79% on Average), since Unbound's pair leans on the healer. The owner accepts this (20 Dec): Unbound's characters are meant mostly to complement other teams, and a pure Unbound team need not beat a Boss. Her damage when Weak and Vulnerable fall off: the lab player doesn't plan around her marks, so these numbers are close to that case.
- **Pure Flesh** is unchanged from the battery's measure: it fires the most ultimates (3.4–3.9 an elite fight on Average).

Numbers are placeholders; tuning is the owner's call.
