# Desktop wrapper: Tauri or Electron

Status: spike done 19 Dec on CachyOS. The owner had the Electron build packaged as the first release candidate (0.1.0, 19 Dec), built as ARCHITECTURE.md's "Desktop build" describes. It passed his test on Windows, and Electron is the wrapper (19 Dec). The spike packages in `dist/desktop-spike/` are superseded. Targets: Linux (AppImage) and Windows (portable build), uploaded to GitHub Releases. Code signing is out of scope for the first release, so Windows SmartScreen will warn.

## How it was measured
- The game was built with the test fight's URL settings kept: four party members, three enemies (Garden Husk, Grafted Stag, Seed Mother), pollen at Fruiting, in a 1600×900 window on a Radeon Vega (Cezanne) at 60 Hz.
- A probe counted frames for 10 s after an 8 s settle, and other pages decoded all 24 sounds and saved to IndexedDB twice. Results went to a local collector.
- Tauri's engine on Linux is the system WebKitGTK. It was driven directly (WebKitGTK 2.54.1 from Python, default settings) instead of through Tauri, so Rust wasn't installed. Electron 45.8.2 (Chromium 156) ran both unpackaged and as a packaged AppImage.

## Results on Linux
| | WebKitGTK (Tauri's engine) | Electron |
|---|---|---|
| Heavy fight, 1x | 59.9 fps, p95 17 ms, worst 20 ms | 59.9 fps, p95 16.7 ms, worst 16.8 ms |
| Heavy fight, scale 2 | not tested: GDK_SCALE has no effect on Wayland | 59.9 fps, worst 16.8 ms |
| WebGL | hardware (WebKit hides the GPU's name) | hardware: ANGLE on radeonsi |
| Sound | **0 of 24 decode** | 24 of 24 |
| Saves (IndexedDB) | not tested | kept between launches, persistent storage granted |
| Download | not measured | AppImage 219 MB; Windows zip 237 MB |

- **Sound is the decider.** WebKitGTK decodes Web Audio through the system's GStreamer, and its decoder needs `deinterleave` from gst-plugins-good. This machine doesn't have that package, so the game is silent. `gst-launch` decodes the same files fine. Each Linux player's sound would depend on which GStreamer plugins their distro happens to install. Tauri can bundle GStreamer into its AppImage (`bundleMediaFramework`), but that gives up most of its size advantage, and it went untested here.
- **Frame rate doesn't separate them.** Both hold the display's 60 fps in the heaviest fight.
- **Size.** About 100 MB of each download is the game's own art. Electron adds about 120–135 MB, after trimming Chromium's locales to English. A Tauri Windows build would add only a few MB, because Windows 11 ships WebView2, which is Chromium. A Linux Tauri AppImage bundles WebKitGTK and wasn't measured.
- **Windows.** Both wrappers run Chromium there, so only Linux differs. On the owner's Windows 11 machine (RTX 5070 Ti, 144 Hz), the Electron build ran the heavy fight at 143.7 fps (19 Dec). The rest of his check is below.

## Found along the way
- **A game bug on large and hi-DPI screens.** The battle backdrop is 1080 px tall, and any frame needing more pixels than that drew it too small, from the top-left. That covers scale 2 here, and the owner's Windows 11 window maximised on a 1440p ultrawide (19 Dec). It happened in plain Chromium too. Fixed on main (bcac23f), and checked by a live resize to 3438×1390; the spike packages were rebuilt with the fix as 0.0.2.
- **The last enemy didn't fall.** The owner found it on Windows (19 Dec), and it happens in Chromium too: the killing hit's own defeat event was dropped when it ended the fight. Fixed in the engine (8efbab6). The spike was rebuilt as 0.0.3, and sound works on Windows.
- **The package must use relative asset paths** (Vite `base: './'`). With absolute paths, Pixi resolves `/assets/x.png` against `app://bloomdrawn/` as `app://assets/x.png`, a different origin, and the battlefield stays empty.
- **Packaging details.** The page loads from a fixed `app://bloomdrawn` origin, so saves don't depend on where the AppImage sits. Electron belongs in devDependencies, or electron-builder packs a second copy of it (+280 MB). electron-builder makes the Windows zip on Linux without Wine.

## Recommendation
Electron. It gives the same Chromium on both platforms, the engine Playwright already tests. Sound, WebGL and saves need nothing from the player's system, and builds for both platforms come from this machine with npm alone. The cost is roughly 120–135 MB more per download.

## For the owner to try on Windows 11
Copy `dist/desktop-spike/Bloomdrawn Spike-0.0.3-win.zip` to the Windows machine and unzip it. (`npm run build` empties `dist/`, so copy it out first.) Run `Bloomdrawn Spike.exe`: it opens the heavy test fight with a frame-rate readout bottom-left after about 18 s. Run it with `--menu` to play from the main menu, and check that sounds play and that a profile survives closing and reopening. The Linux AppImage sits beside it.
