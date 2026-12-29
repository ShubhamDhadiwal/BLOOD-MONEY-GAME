# BLOOD MONEY — Web Prototype

A browser-first crime-action game project for BLOOD MONEY, with a 12-mission 3D web campaign.

## Play locally
Open `index.html` in a modern browser.

## Publish as a web game with GitHub Pages
1. Open repository Settings → Pages.
2. Under Build and deployment, choose Deploy from a branch.
3. Select branch `main` and folder `/ (root)`.
4. Save. GitHub will publish a URL after deployment finishes.

## Controls
- Desktop: WASD / arrow keys to move, Shift to sprint, Space to fire, E to interact, R to reload, Q to switch pistol/SMG, X to dodge roll, Esc to pause.
- Mobile 3D: portrait/vertical layout is supported; touch controls appear automatically on touch devices and narrow screens.
- Mobile 3D: left-side movement pad, right-side FIRE / USE / CAR / RELOAD buttons, and drag on the open right-side area to look around.
- Mobile 3D: CAR enters/exits the drivable vehicle; movement and camera controls remain touch-operated.

## Prototype features
- Responsive browser canvas with a stylized rainy-night city.
- 12 connected campaign missions in the 3D web build, with objective progression, combat encounters, story choices, persistent campaign progress and four finale outcomes (including a secret ending).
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
- Mission 12 includes the campaign's final confrontation framework; the final antagonist is currently labelled THE MASTERMIND in the story canon.
- Final choices now lead to distinct ending narratives. The Ghost ending is secret and requires keeping the ledger copy hidden in Mission 4, telling Daria the identity truth in Mission 6, and preserving the evidence chain in Mission 11.
- All 12 missions now have bilingual English/Hindi character dialogue sequences before their debriefs.
- Earlier 2D prototype code still contains legacy Saranov boss references; these are not the approved final-antagonist identity and require a focused cleanup pass.
- Timed reload animation/feedback; firing is disabled until the reload finishes.
- Enemy line-of-sight checks respect cover, and enemies avoid walking directly through cover.
- Enemy patrol movement, close-range pursuit, ranged attacks and visible enemy health bars.

## Story canon update — December 2026

The campaign narrative now reflects the latest approved story direction:
- Anya does not know Mikhail is her uncle. Her mother (Mikhail's sister-in-law and Elena's sister) gave her Mikhail's number as an emergency contact. Mikhail initially answers believing it is an unknown emergency call; the family relationship is discovered during the investigation.
- Pavel is alive and remains in a coma after the gang-war crash. Mikhail always knew he survived. Elena's final request is that Mikhail leave the mafia and keep his promise for Pavel.
- The detective-turned-cartel-Don antagonist lost his parents, wife and daughter when a rival gang member lost control of a car while fleeing an Orlov-family pursuit during a mafia gang war. The Orlovs caused the dangerous chase, but the crash was not a planned assassination. The detective later becomes Mexico's most powerful cartel Don and seeks revenge.
- The final antagonist is currently labelled **THE MASTERMIND** in the boss encounter; a final personal name has not yet been selected. Viktor Saranov is no longer presented as the final boss in the campaign story.
- Mission dialogue and the investigation beats have been revised to introduce the emergency-contact reveal, Pavel's coma, the fatal car chase and the detective's history.

This update changes campaign narrative text and boss naming, not the underlying game scope. The project remains an early 2D browser prototype. It is not yet a completed 3D game, and a full mission-by-mission browser playthrough, balance pass and release QA are still required.


## New 3D web vertical slice

A first separate 3D browser prototype is available at [prototype-3d.html](prototype-3d.html). The main menu also links to it with **PLAY 3D BUILD**.

Current 3D web campaign includes 12 mission stages, rotating objective locations, hostile NPC encounters, a dedicated Mission 12 Mastermind boss character with an 18-point health pool, a boss health bar, a boss pursuit/attack pattern and a requirement to defeat the boss before extraction, mission progression, three story decisions, a conditional secret ending, campaign progress saved in browser localStorage, third-person movement and camera, rainy night streets, neon lighting, evidence markers, shooting, health/ammo, reload, extraction, restart, and a drivable street car with vehicle camera and headlight beams. It supports desktop keyboard/mouse and mobile portrait touch controls. It uses Three.js from a CDN, so an internet connection is required to load the 3D engine. The 3D JavaScript passed syntax-only checks after removing its CDN import for parsing. Vehicle handling is implemented but still needs real browser playtesting and tuning. Portrait mobile controls and touch camera-look support have been added; actual device testing remains outstanding. Browser playtesting and mobile performance testing are still outstanding.
