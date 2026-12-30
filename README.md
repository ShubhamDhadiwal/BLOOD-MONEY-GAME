# BLOOD MONEY

A browser third-person crime shooter with a 12-mission campaign, built on three.js with no build step.

## Run it

Serve the folder over HTTP (opening `index.html` from disk will not work), for example `python3 -m http.server`, then visit `http://localhost:8000`. Pushing to `main` deploys to GitHub Pages through `.github/workflows/pages.yml`.

`classic.html` is the earlier top-down 2D version. Progress from it, and from the earlier 3D prototype, is carried into the new game when no new save exists.

## Controls

| Action | Desktop | Touch |
| --- | --- | --- |
| Move / drive | WASD | Left stick |
| Look | Mouse | Drag right side |
| Shoot / aim | Left / right click | FIRE / AIM |
| Sprint / handbrake | Shift | RUN |
| Crouch / take cover | C / Space | DUCK / COVER |
| Interact, enter or leave car | E | USE |
| Reload / swap weapon / melee | R / Q / V | R / SWAP / HIT |
| Pause | Esc or P | ❚❚ |

## What is in the game

- 12 missions, each with its own hand-laid location, objectives, checkpoints, evidence to collect and dialogue with Hindi subtitles.
- Pistol, SMG and shotgun; recoil, headshots, reloading, melee, cover.
- Enemies that patrol, investigate gunfire, use line of sight and cover, and retreat when hurt; bosses in missions 3, 8 and 12.
- Driving in mission 1 (required), with cars also available in missions 8, 10 and 11.
- Story choices in missions 4, 6 and 11 that change which allies join later, and four endings.
- Low, Medium, High and Ultra graphics, with automatic resolution scaling on slow devices.

## Not finished, or below the brief

- **Art quality.** Characters, cars and buildings are generated in code. They are animated and skinned, but they are not realistic artist-made models, and faces are very simple.
- **Cinematics.** Cutscenes are a slow orbiting camera with dialogue panels. There is no lip sync or staged acting.
- **Voices** use the browser's speech engine, so they vary by device and some have none.
- **Police** appear as allies or as corrupt enemies. There is no wanted level or police chase.
- **Traffic** is light (mission 1 only). There is no open world: missions are separate areas.
- **Post-processing** such as bloom and real-time reflections is not implemented.
- **Physical devices.** Testing so far is automated, in desktop Chrome with software rendering and emulated phone screens. Frame rate on a real mid-range Android, iPhone Safari behaviour, audio, and how difficulty feels to a person are all untested.

## Testing

Open `index.html?debug` to expose `window.BM` for automated tests.
