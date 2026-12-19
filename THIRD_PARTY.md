# Third-party components

Bloomdrawn's own work is licensed under CC BY-NC-SA 4.0 (see [LICENSE](LICENSE)). The components below aren't ours, and each keeps its own licence. Their licence texts are in [`licenses/`](licenses), copied unmodified from each package (or, where a package ships none, from its upstream repository).

## Code bundled into the game

These are the npm packages whose code ends up in the built game: the dependencies in `package.json` and the packages they pull in. Each licence was read from the package itself.

| Package | Version | Licence | Text | Source |
|---|---|---|---|---|
| react | 19.3.1 | MIT | [react-LICENSE.txt](licenses/react-LICENSE.txt) | https://github.com/react/react |
| react-dom | 19.3.1 | MIT | [react-dom-LICENSE.txt](licenses/react-dom-LICENSE.txt) | https://github.com/react/react |
| scheduler (used by react-dom) | 0.28.0 | MIT | [scheduler-LICENSE.txt](licenses/scheduler-LICENSE.txt) | https://github.com/react/react |
| pixi.js | 8.22.0 | MIT | [pixi.js-LICENSE.txt](licenses/pixi.js-LICENSE.txt) | https://github.com/pixijs/pixijs |
| @pixi/colord (used by pixi.js) | 2.9.6 | MIT | [pixi-colord-LICENSE.txt](licenses/pixi-colord-LICENSE.txt), from upstream: the package ships no licence file | https://github.com/omgovich/colord |
| earcut (used by pixi.js) | 3.2.4 | ISC | [earcut-LICENSE.txt](licenses/earcut-LICENSE.txt) | https://github.com/mapbox/earcut |
| eventemitter3 (used by pixi.js) | 5.0.4 | MIT | [eventemitter3-LICENSE.txt](licenses/eventemitter3-LICENSE.txt) | https://github.com/primus/eventemitter3 |
| ismobilejs (used by pixi.js) | 1.1.1 | MIT | [ismobilejs-LICENSE.txt](licenses/ismobilejs-LICENSE.txt) | https://github.com/kaimallea/isMobile |
| parse-svg-path (used by pixi.js) | 0.2.0 | MIT | [parse-svg-path-LICENSE.txt](licenses/parse-svg-path-LICENSE.txt) | https://github.com/jkroso/parse-svg-path |
| tiny-lru (used by pixi.js) | 11.4.7 | BSD-3-Clause | [tiny-lru-LICENSE.txt](licenses/tiny-lru-LICENSE.txt) | https://github.com/avoidwork/tiny-lru |
| motion | 14.3.0 | MIT | [motion-LICENSE.txt](licenses/motion-LICENSE.txt) | https://github.com/motiondivision/motion |
| framer-motion (used by motion) | 14.3.0 | MIT | [framer-motion-LICENSE.txt](licenses/framer-motion-LICENSE.txt) | https://github.com/motiondivision/motion |
| motion-dom (used by motion) | 14.3.0 | MIT | [motion-dom-LICENSE.txt](licenses/motion-dom-LICENSE.txt) | https://github.com/motiondivision/motion |
| motion-utils (used by motion) | 14.1.1 | MIT | [motion-utils-LICENSE.txt](licenses/motion-utils-LICENSE.txt) | https://github.com/motiondivision/motion |
| zod | 4.6.7 | MIT | [zod-LICENSE.txt](licenses/zod-LICENSE.txt) | https://github.com/colinhacks/zod |
| idb-keyval | 6.3.0 | Apache-2.0 | [idb-keyval-LICENSE.txt](licenses/idb-keyval-LICENSE.txt) (the package's notice) and [apache-2.0.txt](licenses/apache-2.0.txt) (the licence, from apache.org) | https://github.com/jakearchibald/idb-keyval |

Some packages in the dependency tree never reach the build, because the game doesn't use the parts of pixi.js that need them: gifuct-js, js-binary-schema-parser, @xmldom/xmldom and tslib. Type-only packages (@types/earcut, @webgpu/types) don't ship either.

## Fonts

Bundled through the @fontsource packages (5.3.0).

| Font | Licence | Text | Source |
|---|---|---|---|
| Cormorant Garamond | SIL Open Font License 1.1 | [cormorant-garamond-OFL.txt](licenses/cormorant-garamond-OFL.txt) | https://github.com/CatharsisFonts/Cormorant |
| Nunito Sans | SIL Open Font License 1.1 | [nunito-sans-OFL.txt](licenses/nunito-sans-OFL.txt) | https://github.com/Fonthausen/NunitoSans |

## Sound effects

Every sound effect in `src/assets/sound/` comes from Kenney's packs (Casino Audio, Impact Sounds, Interface Sounds and RPG Audio), released under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) (public domain). Credit isn't required, but it's given gladly: https://kenney.nl

## The desktop builds

The Windows and Linux builds also contain the Electron runtime (MIT) and the Chromium it embeds. Their licence texts ship inside each build as `LICENSE.electron.txt` and `LICENSES.chromium.html`, beside the program. Source: https://github.com/electron/electron
