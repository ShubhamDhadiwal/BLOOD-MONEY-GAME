# BLOOD MONEY — Playable Web Builds

A browser-first crime-action project. The repository contains two playable builds so you can test the campaign now while the 3D version continues to mature.

## Play the game

- **[Play the 3D build](prototype-3d.html)** — third-person 3D prototype with keyboard/mouse and mobile touch controls. This is the experimental 3D campaign.
- **[Play the story campaign](index.html)** — top-down 2D campaign with all 12 missions, bilingual story dialogue, mission-specific layouts, combat, checkpoints, story decisions and four endings.

For browser testing, publish this repository with GitHub Pages. A deployment workflow is included at `.github/workflows/pages.yml` and runs on every push to `main`. In GitHub, open **Settings → Pages** and set **Build and deployment → Source → GitHub Actions** if it is not already selected. Then open **Actions** and wait for **Deploy BLOOD MONEY to GitHub Pages** to finish successfully. The site root opens the 2D story campaign (`index.html`); open `prototype-3d.html` at the same site URL for the 3D build. Both builds need an internet connection; the 3D build loads Three.js from a CDN.

## 3D build controls

**Desktop**
- WASD: move
- Mouse: look around
- Click: fire
- E: inspect objectives / extract
- R: reload
- Shift: sprint
- F: enter or exit the car

**Mobile**
- Portrait and landscape layouts are supported.
- Left-side pad: move.
- Drag the right-side open area: look around.
- FIRE, USE, CAR and RELOAD buttons appear on screen.

The 3D campaign has 12 stages, objective markers, hostile encounters, a drivable car, local browser campaign saving, story decisions, four possible endings and a dedicated Mission 12 Mastermind encounter with a boss health bar. Campaign state, collected objectives and player resources are periodically saved in browser localStorage. Use the same browser and device to continue a saved run.

## 2D story campaign controls

- WASD / arrow keys: move
- Space: fire
- E: interact
- R: reload
- Q: switch pistol / SMG
- X: dodge
- Esc / Pause: pause menu

The 2D build contains all 12 missions, English dialogue with Hindi subtitles, mission briefings and debriefs, mission-specific objective/cover/pickup layouts, combat and enemy AI, checkpoint restart, manual save, browser auto-save, three story decisions and four finale outcomes. The secret Ghost ending requires specific earlier choices.

## Story canon

- Mikhail is a former Orlov-family enforcer who leaves the criminal life after promising Elena to protect their son Pavel. Pavel survives the gang-war crash but remains in a coma; Mikhail knows he is alive.
- In the present, Mikhail has assumed the identity of his lookalike, the real police officer Alexei Volkov, who died.
- Anya does not know Mikhail is her uncle. Her mother, his sister-in-law and Elena's sister, gave her his number as an emergency contact. Mikhail answers thinking it is an unknown emergency call and only later discovers the family connection.
- The antagonist, THE MASTERMIND, was a private detective. His parents, wife and daughter died when a rival gang member lost control of a car while fleeing an Orlov-family pursuit during a gang war. The Orlovs caused the dangerous chase, but the crash was not a planned assassination. The detective later becomes Mexico's most powerful cartel Don and seeks revenge.

## Honest testing status

JavaScript syntax checks have passed for the current 2D campaign, campaign logic and 3D page. These checks do **not** prove the game has been fully played through in a real browser. The following still need real-device testing and polish:

- Complete playthrough on desktop and Android, including all mission transitions and each ending.
- Mobile performance, touch-control comfort and screen-size edge cases.
- 3D collisions, vehicle handling, boss balance and camera behaviour.
- Richer mission-specific 3D environments, cinematics, sound/music and final art polish.
- Browser compatibility and release QA.

This is a playable web test build, not a finished commercial-quality or native Android/Windows release. Progress is stored locally in the browser; it is not a cloud save.
