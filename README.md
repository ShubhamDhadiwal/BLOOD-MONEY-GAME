# BLOOD MONEY — Web Prototype

A browser-playable crime-action prototype for BLOOD MONEY.

## Play locally
Open `index.html` in a modern browser.

## Publish as a web game with GitHub Pages
1. Open repository Settings → Pages.
2. Under Build and deployment, choose Deploy from a branch.
3. Select branch `main` and folder `/ (root)`.
4. Save. GitHub will publish a URL after deployment finishes.

## Controls
- Desktop: WASD / arrow keys to move, Shift to sprint, Space to fire, E to inspect, R to reload, Esc to pause.
- Mobile: on-screen movement, USE and FIRE buttons.

## Prototype features
- Responsive browser canvas with a stylized rainy-night city.
- Evidence collection, two hostile NPCs, shooting and health.
- Browser auto-save using localStorage at evidence/checkpoint changes; manual save and checkpoint restart are available from the pause menu.
- New Game / Continue, pause menu, manual save, checkpoint restart and checkpoint recovery.

## Honest scope
This is an early playable 2D top-down browser prototype, not the planned full 3D game. Cinematic video calls, driving, full story mission, cloud saves, and native Android/Windows exports remain future work.


## Campaign runtime update

The browser prototype now includes a connected 12-mission campaign progression layer in `campaign.js`, with mission briefings, objective markers, interaction / reach / combat objectives, story choices, debrief transitions, local campaign progress and four finale outcomes. The missions currently share the prototype's existing 2D map and combat systems; bespoke district environments, cinematic sequences, voice acting and the planned 3D presentation are still future implementation work. This is a playable campaign framework, not a finished 3D release.
