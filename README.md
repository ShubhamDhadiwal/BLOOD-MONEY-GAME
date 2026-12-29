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
- Desktop: WASD / arrow keys to move, Shift to sprint, Space to fire, E to interact, R to reload, Q to switch pistol/SMG, X to dodge roll, Esc to pause.
- Mobile: tap WEAPON to switch pistol/SMG; separate ammo pools are retained when switching.
- Mobile: on-screen movement, USE, FIRE, DODGE and weapon-switch buttons.

## Prototype features
- Responsive browser canvas with a stylized rainy-night city.
- 12 connected missions with objective progression, combat encounters, story choices and four finale outcomes.
- Mission briefing cards with English narrative and Hindi subtitles.
- Enemy projectile attacks with a damage cooldown, giving players a chance to dodge incoming fire.
- Mission-specific district palettes and props (market stalls, tram tracks, freight structures, casino frontage, police HQ and riverside).
- Hindi mission briefing subtitles alongside English objectives.
- Browser auto-save using localStorage at evidence/checkpoint changes; manual save and checkpoint restart are available from the pause menu.
- New Game / Continue, pause menu, manual save, objective checkpoint saving and checkpoint restart.

## Honest scope
This is an early playable 2D top-down browser prototype, not the planned full 3D game. Cinematic video calls, driving, full story mission, cloud saves, and native Android/Windows exports remain future work.


## Campaign runtime update

The browser prototype now includes a connected 12-mission campaign progression layer in `campaign.js`, with mission briefings, objective markers, interaction / reach / combat objectives, story choices, debrief transitions, local campaign progress and four finale outcomes. Each mission now has its own district colour treatment and Hindi briefing subtitle. Missions still use the shared 2D map and combat foundation; bespoke mission layouts, cinematic video-call scenes, driving, boss encounters, voice acting, native Android/Windows packaging and full QA remain unfinished. The project has not yet completed a full browser playthrough or release testing. This is a playable campaign framework, not a finished 3D release.

- Tactical cover props with movement collision and blocking of player/enemy projectiles.
- Dodge roll with a short damage-avoidance window and cooldown.
- Switchable pistol and SMG, each with separate magazine/reserve ammo, different fire rates, projectile speeds and damage; selected weapon and ammo pools are saved.
- Mission progression increases enemy durability and varies patrol spawn positions across districts.
- Each of the 12 campaign missions now loads its own tactical cover arrangement; cover affects movement and blocks incoming/outgoing fire.
- Mission-specific health, ammunition and SMG pickups can be collected with the USE/interaction control.
- Mission 12 now marks Viktor Saranov as a high-health final boss with a distinct visual and boss health bar.
- Final choices now lead to distinct ending narratives. The Ghost ending is secret and requires keeping the ledger copy hidden in Mission 4, telling Daria the identity truth in Mission 6, and preserving the evidence chain in Mission 11.
- All 12 missions now have bilingual English/Hindi character dialogue sequences before their debriefs.
- Viktor Saranov has a two-phase boss fight: his movement and firing rate increase below half health, and his projectiles deal heavier damage.
- Timed reload animation/feedback; firing is disabled until the reload finishes.
- Enemy line-of-sight checks respect cover, and enemies avoid walking directly through cover.
- Enemy patrol movement, close-range pursuit, ranged attacks and visible enemy health bars.
