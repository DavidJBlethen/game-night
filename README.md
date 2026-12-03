# Game Night

Offline-ready games to play together on one phone, tablet or computer: Slot Racer, Froggy Feast, Boulder Bash, Sound Sliders, Car Wash Match and Job Site.

## Working on it with Claude Code

Open this folder in Claude Code. `CLAUDE.md` tells it how the project works, so you can just ask things like:

- "Make the dozers in Boulder Bash a bit slower"
- "Add a dump-truck racing game" or `/new-game dump truck racing`
- "Deploy the Froggy Feast change"

## Setup (once)

```
npm install
npx playwright install chromium
cp .env.example .env      # then fill in your host's details (used only for deploying)
```

- `npm test` checks every game and the offline mode, and saves screenshots to `tests/screens/`.
- `npm run serve` runs it at http://127.0.0.1:8765/ to play locally.
- `npm run deploy` uploads anything that changed in `site/`. `scripts/deploy.sh <file>` uploads one file.

## Installing on a phone

Open the site's address over https, then Share → Add to Home Screen (iPhone) or Install app (Android/Chrome). Updates arrive by themselves the next time it's opened online.
