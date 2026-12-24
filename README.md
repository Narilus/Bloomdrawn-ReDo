# Bloomdrawn

A roguelike deckbuilder with a full gacha collection, and no monetisation at all.

![A fight at Depth 1: the party of four on the left, two Bloom-Rib Hounds on the right, the hand of cards below](docs/screenshots/combat.jpg)

A flower of flesh came down and opened on the world. It grows into living things and remakes them: petals on meat, vines through bone. You lead expeditions into the land it has taken, and the longer you stay, the further it blooms.

You collect characters, take four of them into the Bloom, and their cards become one shared deck. Every pull is earned in play. There is nothing to buy, no stamina and no daily chores.

## How it plays

**The party is the deck.** Each of your four characters brings five cards, a passive and an ultimate. Each turn you have 6 Mana and a hand of 5, and every enemy shows exactly what it will do next. Change the party and you change the deck, the resources you build and how the fight goes.

**Four Domains, four engines.** Every character belongs to a Domain, and each Domain plays differently:

- **Flesh** builds Embryo and spends it for bonus effects, wearing enemies down with Poison and Bleed.
- **Rapture** grows Tentacles that all strike at the end of every turn, weak at first and overwhelming later.
- **Spirit** builds Essence and holds Rituals: expensive cards that get cheaper each turn you keep them.
- **Unbound** has no resource of its own. It bends the others with Mana, draw, debuffs and control.

**Expeditions.** A run is a board of hex tiles you roam freely. You'll find fights, elites, events, shops and camps, with a Boss at the end. The Bloom clock ticks as you go, and each stage makes the enemies stronger and the rewards richer. So the question is always how long to linger. Wins add cards to your deck for the rest of the run. Depths 1 to 50 run through five regions, each further into the Bloom.

**Collection.** Pulls come from winning runs and from growing your characters. Banners keep the pity count on screen, with odds and history one click away. Characters gain levels and ascend, duplicates unlock Potential, and weapons equip in team presets. Trials pit you against one boss per Domain over five tiers.

## Screenshots

| | |
|---|---|
| ![The main menu, with a priestess in plum robes beside the list of menu items](docs/screenshots/main-menu.jpg) | ![The character banner, with its Focus character and the Pull 1 and Pull 10 buttons](docs/screenshots/banner.jpg) |
| ![A character page showing Maelia's passive, ultimate and five cards](docs/screenshots/character.jpg) | ![The Victory panel after a fight, offering a choice of three cards](docs/screenshots/card-reward.jpg) |

## No monetisation

Bloomdrawn has no real-money purchases of any kind, and nothing in it exists to pressure you to spend or to log in.

- No paid pulls, premium currency, battle pass, cosmetics or ads.
- A reward that says "1 pull" is one pull. No currency converts into pulls.
- Odds, pity and your pull history are always one click away.
- No energy, stamina or daily caps, and no expiring offers.
- A character at zero duplicates fully does her job. Duplicates deepen her; they never fix her.

## Download and play

Builds for Windows and Linux are on the [Releases](https://github.com/Narilus/Bloomdrawn-ReDo/releases) page. The [changelog](CHANGELOG.md) lists what each version adds and fixes.

- **Windows:** a portable `.exe` with no installer. It isn't code-signed, so SmartScreen will warn you: choose **More info**, then **Run anyway**.
- **Linux:** an AppImage. Make it executable (`chmod +x`) and run it.

Saves are kept in `%APPDATA%\Bloomdrawn` on Windows and `~/.config/Bloomdrawn` on Linux. Options can export and import them. F11 toggles fullscreen.

## Content warnings

Bloomdrawn is a flesh-horror fantasy. Its tone is curiosity and unease rather than cruelty, but it contains:

- **Throughout:** body horror and transformation; surgical and medical imagery (sutures, stitched skin, needles); pregnancy, birth and fertility imagery; cults and religious ritual.
- **In some content:** disease and infection; implied human experimentation; insects; clustered holes (trypophobia); stylised wounds; mildly suggestive character designs; self-sacrifice (cards and choices that cost HP).

There are no blood effects or gore, no nudity, and no flashing lights.

## Tech stack

- **TypeScript** throughout, in strict mode.
- **A pure rules engine** (`src/engine`). It has no DOM, no clock and no `Math.random`, and all randomness comes from named seeded streams. The same state and commands always give the same result, so saves are exact and fights can be replayed in tests.
- **Content as data:** characters, cards, enemies and relics are typed definitions validated with **Zod**. The engine never checks which character or card it's running.
- **React** for screens, menus and the hand of cards, and **PixiJS 8** for the battlefield. **Motion** animates both, so cards and sprites share one timing system.
- **Vite** builds the game. Saves are versioned JSON in IndexedDB through **idb-keyval**.
- **Vitest** tests the rules (operations, character kits, golden replays, content validation), and **Playwright** runs smoke tests and screenshots.
- **Electron** and **electron-builder** make the desktop builds.

## Building from source

You need Node.js 26.11 or newer.

```sh
npm install
npm run dev            # run the game in the browser at http://localhost:5173
npm run check          # typecheck, lint and unit tests
npm run e2e            # Playwright smoke tests
npm run desktop        # build the game and run it in Electron
npm run package        # the Windows .exe and the Linux AppImage, in release/
```

## Documentation

- [Design](docs/DESIGN.md): what the game is and why.
- [Architecture](docs/ARCHITECTURE.md): how it is built.
- [Plan](PLAN.md) and [Decisions](DECISIONS.md): where development stands and what has been decided.

## Licence

Bloomdrawn is free and source-available. It isn't "open source" in the formal sense, because its licence forbids commercial use.

Everything in this repository is licensed under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/), with one additional permission (see [LICENSE](LICENSE)). In plain words:

- Forking it, changing it and improving it are welcome.
- Selling it, or anything made from it, isn't.
- A fork must credit the original project and stay under the same licence.
- A copy or fork may accept voluntary donations, as long as they unlock nothing and no part of it is sold or paywalled.

If you fork it, please give your version its own name rather than "Bloomdrawn".

Third-party parts (libraries, fonts and sound effects) keep their own licences; see [THIRD_PARTY.md](THIRD_PARTY.md).

## Contributing

Pull requests are accepted under the project's licence: by opening one, you agree that your contribution is licensed under CC BY-NC-SA 4.0 with the additional permission in [LICENSE](LICENSE).

## AI disclosure

Bloomdrawn is made by one developer working with AI tools. To be specific:

- **Design is the developer's.** The concept, rules, balance targets, character kits and every decision in [DECISIONS.md](DECISIONS.md) are his. The design documents and drafts are a mix of his own writing and AI-assisted drafting (Claude and DeepSeek), and he plays every milestone and signs off how it feels.
- **The code is AI-written.** The code, tests and documentation, this README included, were written by Anthropic's Claude through Claude Code, under the developer's direction and review. Balance is measured with simulated runs, but the targets are set by the developer.
- **The images are AI-generated.** Characters, enemies, backgrounds, cards, icons and frames were generated with OpenAI's image model through the Codex CLI, from written briefs in [`art/briefs/`](art/briefs). The developer chose every image, often after several rounds. Background removal and resizing are done by scripts in this repo.
- **The writing is part human, part AI-assisted.** Names, card text and flavour are a mix of the developer's own writing and drafts made with AI (Claude and DeepSeek), each approved or rewritten by him.
- **The sound and fonts aren't AI-made.** Sound effects are from [Kenney](https://kenney.nl)'s CC0 packs. The fonts are Cormorant Garamond and Nunito Sans, under the SIL Open Font License.
