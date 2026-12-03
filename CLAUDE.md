# Game Night

A home-screen web app (PWA) of games a dad plays with his young son on one phone, tablet or computer. Everything works offline after install. The son loves construction vehicles.

## Layout

```
site/                       ← the only folder that gets uploaded to the web host
  index.html                home screen; reads games.json and renders a card per game
  games.json                the catalog (see schema below)
  manifest.webmanifest      PWA name/icons/colors
  sw.js                     service worker: network-first, caches everything. Do not edit unless asked.
  icons/                    app icons (192, 512, maskable 512, apple-touch 180)
  games/<folder>/index.html one self-contained game
  games/<folder>/cover.svg  320×200 card picture
tests/smoke.mjs             Playwright smoke test of every game in games.json
scripts/serve.mjs           tiny static server for local testing (no deps)
scripts/deploy.sh           uploads site/ to the host with lftp (settings in .env)
```

## How updates reach devices

`sw.js` asks the server for the newest copy of every file and caches it, so installed copies update on their own whenever they're opened online. **No version bumps, no asset lists.** The home screen also pre-caches every game listed in games.json. The user does not want to re-upload zips: deploy only the files that changed.

## Rules for every game

- One self-contained `index.html`: inline CSS and JS, no CDN, no fonts or images from the network (offline must work). System fonts only (`ui-rounded, system-ui, …`).
- Head must include the PWA block (copy from an existing game): theme-color, apple-mobile-web-app-* metas, `<link rel="manifest" href="../../manifest.webmanifest">`, apple-touch-icon.
- Menu card starts with `<a class="back" href="../../">← All games</a>`, then only the essentials (players/mode, computer level, the main pick) and the start button; everything else goes in collapsed `<details class="tune">` sections below it: "More options" (rows carry `data-sum` so the summary shows current choices), "Tuning", "How to play". The results card has Play again / Change setup / All games.
- Wrap the script in `{ … }` with `'use strict'`. `localStorage` keys are namespaced (`slotracer.*`, `froggy.*`, `boulder.*`) and every access is in try/catch.
- Touch first, phones first. Two players share one phone **face to face**: each player's controls sit on their own end of the screen and every label, banner and score that player needs is rotated to face them (180° top, ±90° for left/right ends in landscape). Use `env(safe-area-inset-*)` padding.
- Keyboard and mouse also work (one key set per player, shown in the menu help).
- Sound via WebAudio, created on the first tap (`unlock()`), with a mute button that's remembered.
- **Kid options are a requirement**, not a nice-to-have: a gentle computer level as default and a per-player helper (e.g. "Who can fly off", "Aim help", "Helper: bigger dozer, smaller truck") so the son can play against his dad.
- **Tuning**: the user wants an option for essentially every gameplay constant. Keep constants in a `TUNE_DEFAULT` object, expose them with sliders in a `<details>` "Tuning" section (`TUNE_SPEC` rows: key, label, min, max, step, formatter), persist them, and offer "Reset". Presets are welcome.
- Original themes and art only (all drawn in canvas/SVG). No trademarked names, characters or look-alikes of real products (e.g. Froggy Feast is "inspired by" a famous marble game but has its own frogs and fireflies).

## games.json schema

```json
{ "folder": "boulder-bash", "title": "Boulder Bash", "blurb": "One line.", "chips": ["1–2 players", "vs computer"], "color": "#e6a700" }
```

## The games so far

**Slot Racer** (`games/slot-racer`): 4-lane slot cars on a Catmull-Rom track (7 tracks: Speedway, Hairpin, Kidney, Oval, Dogbone, Esses, Canyon — new ones are appended so lap-record keys, which use the track index, stay valid) with a crossover (lanes 1↔4, 2↔3 swap each lap, so every lane is equal over 2 laps; laps are 4/6/10). Throttle pads are analog (slide toward the track). Cars deslot when lateral accel `v²·k > grip` for longer than the slip time. Crossover crashes, same-slot rear bumps, "Keep racing" vs "Track call" (delayed power cut + restart penalty for the cause, so crashing isn't an exploit). AI looks ahead for braking, makes occasional mistakes, gives way at the crossover. Crashes: Keep racing / Track call / No crashes (cars pass through each other and slide instead of deslotting; records paused), "Who can fly off" (Everyone / Not P1 / Not P2 / Nobody) and tuning presets Classic/Magnets/Loose/Arcade; lap records are per preset and paused when anyone can't fly off. Phone 2-player: pads at opposite ends (top/bottom upright, left/right sideways).

**Froggy Feast** (`games/froggy-feast`): 4 frog seats around a pond (bottom/top/left/right = P1–P4), computer frogs fill empty seats. Tap position on your pad sets the tongue angle (±55°). Fireflies (1 pt) and golden beetles (3 pts) leave a jar; most points when all are eaten wins. Aim help per player; computer levels Sleepy/Hungry/Starving.

**Boulder Bash** (`games/boulder-bash`): bulldozer air hockey on a 600×1000 world (Yellow bottom, Blue top; rotated 90° on landscape screens). Drag on your half to drive; boulder(s) bounce off barriers; score by pushing into the other dump truck. 1–3 boulders, first to 3/5/7/10, Helper (bigger dozer + narrower truck to guard), computer Rookie/Foreman/Boss. "Dozer drive": Smooth (eases toward the finger) or Exact (sits under the finger; the move is spread over the physics sub-steps so fast swipes still connect). Backup-alarm beeps on a goal.

## Testing

```
npm install            # once: installs Playwright
npx playwright install chromium
npm test               # serves site/ and smoke-tests every game in games.json
```

If Playwright can't download its browser, point it at an installed Chrome/Chromium with `CHROME_PATH=/path/to/chrome npm test`.

Every game's start button must have `id="startBtn"`. The smoke test opens the home screen and each game at phone (portrait + landscape) and desktop sizes, starts a round, fails on any page error, checks offline loading, and saves screenshots to `tests/screens/` — look at them after visual changes. For gameplay changes, also simulate a few rounds (expose a temporary debug hook, remove it before deploying).

## Deploying

`npm run deploy` (or `scripts/deploy.sh [files…]`) uploads `site/` with lftp using `.env` (copy `.env.example`; never commit `.env`). With file arguments it uploads only those paths, e.g. `scripts/deploy.sh games/froggy-feast/index.html`. Always tell the user exactly which files changed.

## Adding a game

Use `/new-game <idea>` (see `.claude/commands/new-game.md`).

**Sound Sliders** (`games/sound-sliders`): a reading game, not a versus game (so no computer level, sound or tuning). Drag the left slider to sound out each letter, the right one to say the word fast; 200 picture words in packs, optional picture check. Exception to "system fonts only": the Andika latin subset (SIL OFL 1.1) is embedded as base64 `@font-face` "Andika School" so the single-story a shows on every device offline; More settings → Letter a switches to the system font (book a). State in `soundsliders.state`.

**Car Wash Match** (`games/car-wash-match`): muddy cars (car, pickup, bus, dump truck, racer) roll into a wash; tap the brush matching the car's ticket (Colors / Shapes / Color + shape (white sponges stamped with colored shapes; exactly one matches both, the rest share its color or its shape) / Color words; in Color words the car stays grey until scrubbed so its color can't give the word away). One lane per player, each rotated to face its player (top 180° in portrait, ±90° sideways on landscape phones); vs computer the computer's lane is upright and smaller. First to 5/8/12 cars, 3/4/6 brushes, Practice mode, spoken prompts (speechSynthesis, one human only). Helper: fewer brushes, no oops pause, the right brush glows after a delay. Computer Sleepy/Busy/Speedy (react 3.2/1.7/0.8 s, miss 15/6/2%), tuned by simulation: a typical little kid beats Sleepy ~80%, a quick grown-up beats Speedy ~20%. Embeds the Andika latin subset like Sound Sliders, for on-canvas words.

**Job Site** (`games/job-site`): read the job sign ("Scrape up the old, cracked road.") and tap the machine or tool that does it; it drives across the scene and the next stage appears behind it. Projects (steps in `PROJECTS`, tools in `TOOLS` with a "does" phrase used for the wrong-pick message): New road (scraper → bulldozer, sometimes → dump truck → paver → roller → line painter), House, Pond, Playground. Both players build the same projects in the same order (`plan`). Hint levels Picture / Shadow / Word / Job only; the computer's reaction scales with the hint (`HINT_SLOW` 1/1.15/1.3/1.5) since harder hints mean more reading. `CONFUSE` pairs (excavator/shovel, paint roller/line painter) never appear as a wrong card for each other. Same lane layout, helper, speech and Andika embed as Car Wash Match. Computer Sleepy/Busy/Speedy (react 4.0/2.2/1.1 s, miss 15/6/2%), simulated: a little kid beats Sleepy ~90% with pictures and ~60% on Job only (~100% with Helper); an older kid beats Busy ~75%; a quick grown-up beats Speedy ~25%.
