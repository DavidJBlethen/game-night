---
description: Build a new Game Night game and add it to the catalog
argument-hint: <game idea>
---

Build a new Game Night game: $ARGUMENTS

1. Read CLAUDE.md and skim one existing game (`site/games/boulder-bash/index.html` is the most compact) to match its structure: PWA head block, menu card with "← All games", settings segments, Tuning `<details>`, results card, mute/menu buttons, countdown, sound unlock.
2. If the idea leaves something important open (number of players, theme), ask one short question; otherwise pick sensible defaults and say what you chose. Lean toward themes the son likes (construction vehicles) when the idea allows.
3. Create `site/games/<folder>/index.html` (self-contained, offline, face-to-face two-player layout on phones, a computer opponent with a gentle default level, a per-player helper option, sliders for every gameplay constant).
4. Draw `site/games/<folder>/cover.svg` (320×200, original art) and add an entry to `site/games.json`.
5. Run `npm test`, fix any errors, and look at the screenshots in `tests/screens/` for layout problems at phone sizes.
6. Simulate a few rounds to check the game can actually be won and lost, and that the computer level isn't unfair.
7. Report what you built and the exact files to upload (the new game folder and `games.json`). Deploy only if the user asks.
