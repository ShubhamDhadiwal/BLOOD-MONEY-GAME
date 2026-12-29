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
- Desktop: WASD / arrow keys to move, Shift to sprint, Space to fire, E to inspect, R to reload (timed), X to dodge roll, Esc to pause.
- Mobile: on-screen movement, USE, FIRE and DODGE buttons.

## Prototype features
- Responsive browser canvas with a stylized rainy-night city.
- 12 connected missions with objective progression, combat encounters, story choices and four finale outcomes.\n- Mission briefing cards with English narrative and Hindi subtitles.\n- Enemy projectile attacks with a damage cooldown, giving players a chance to dodge incoming fire.\n- Mission-specific district palettes and props (market stalls, tram tracks, freight structures, casino frontage, police HQ and riverside).\n- Hindi mission briefing subtitles alongside English objectives.
- Browser auto-save using localStorage at evidence/checkpoint changes; manual save and checkpoint restart are available from the pause menu.
- New Game / Continue, pause menu, manual save, objective checkpoint saving and checkpoint restart.

## Honest scope
This is an early playable 2D top-down browser prototype, not the planned full 3D game. Cinematic video calls, driving, full story mission, cloud saves, and native Android/Windows exports remain future work.


## Campaign runtime update

The browser prototype now includes a connected 12-mission campaign progression layer in `campaign.js`, with mission briefings, objective markers, interaction / reach / combat objectives, story choices, debrief transitions, local campaign progress and four finale outcomes. Each mission now has its own district colour treatment and Hindi briefing subtitle. Missions still use the shared 2D map and combat foundation; bespoke 3D levels, cinematic video-call scenes, driving, voice acting, native Android/Windows packaging and full QA remain unfinished. This is a playable campaign framework, not a finished 3D release.

- Tactical cover props with movement collision and blocking of player/enemy projectiles.\n- Dodge roll with a short damage-avoidance window and cooldown.\n- Timed reload animation/feedback; firing is disabled until the reload finishes.\n- Enemy line-of-sight checks respect cover, and enemies avoid walking directly through cover.
- Enemy patrol movement, close-range pursuit, ranged attacks and visible enemy health bars.
