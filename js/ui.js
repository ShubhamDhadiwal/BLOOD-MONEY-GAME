// Menus, HUD, cutscene overlays and input wiring.
import * as game from './game.js';
import { missions } from './story.js';
import { audio } from './audio.js';

const $ = id => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const touch = () => matchMedia('(pointer:coarse)').matches;
let toastTimer, noteTimer;

export function show(name) {
  const playing = name === 'hud';
  $('hud').hidden = !playing; $('touch').hidden = !(playing && touch());
  $('screen').hidden = playing;
  if (playing) { $('screen').textContent = ''; if (!touch()) document.querySelector('canvas').requestPointerLock?.()?.catch?.(() => {}); }
  else document.exitPointerLock?.();
  if (name === 'menu') menu();
}
function panel(cls) {
  show('screen'); const s = $('screen'); s.textContent = ''; s.className = cls;
  const card = el('div', 'card'); s.append(card); return card;
}
function button(parent, label, fn, cls = '') {
  const b = el('button', cls, label); b.type = 'button'; b.onclick = () => { audio.init(); audio.empty(); fn(); }; parent.append(b); return b;
}
export function letterbox(on) { document.body.classList.toggle('cine', on); }
export function toast(t) { const e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => e.classList.remove('on'), 2600); }
export function note(title, text) { const e = $('note'); e.textContent = ''; e.append(el('b', '', title), el('p', '', text)); e.classList.add('on'); clearTimeout(noteTimer); noteTimer = setTimeout(() => e.classList.remove('on'), 5200); }

// ---------------- menus
function menu() {
  letterbox(false);
  const save = game.loadSave(), c = panel('menu');
  c.append(el('div', 'kicker', 'A NOVIGRAD CRIME THRILLER'), el('h1', '', 'BLOOD MONEY'));
  if (save && !save.complete) button(c, `CONTINUE  ·  ${missions[save.mission].title}`, () => { game.G.save = save; fullscreen(); game.beginMission(save.mission); }, 'primary');
  button(c, 'NEW GAME', () => {
    const go = () => { game.G.save = { mission: 0, step: 0, choices: {}, unlocked: 0, evidence: [], health: 100, arsenal: null, weapon: 'pistol' }; fullscreen(); game.beginMission(0, { fromStart: true }); };
    if (save) confirmBox('Start a new campaign?', 'This replaces your saved progress and story choices.', 'START OVER', go, menu); else go();
  }, save && !save.complete ? '' : 'primary');
  if (save) button(c, 'CHAPTERS', () => chapters(save));
  button(c, 'SETTINGS', () => settingsPanel(menu));
  button(c, 'CONTROLS', () => controls(menu));
  const a = el('a', 'link', 'Classic 2D version'); a.href = 'classic.html'; c.append(a);
}
function fullscreen() {
  audio.init();
  if (!touch()) return;
  document.documentElement.requestFullscreen?.().then(() => screen.orientation?.lock?.('landscape').catch(() => {})).catch(() => {});
}
function confirmBox(title, text, yes, onYes, back) {
  const c = panel('menu'); c.append(el('h2', '', title), el('p', '', text));
  button(c, yes, onYes, 'primary'); button(c, 'BACK', back);
}
function chapters(save) {
  const c = panel('menu wide'); c.append(el('h2', '', 'CHAPTERS'));
  const grid = el('div', 'grid'); c.append(grid);
  missions.forEach((mm, i) => {
    const b = button(grid, i <= (save.unlocked || 0) || save.complete ? mm.title : `${String(i + 1).padStart(2, '0')} · LOCKED`, () => { game.G.save = { ...save, mission: i, step: 0, complete: false }; fullscreen(); game.beginMission(i, { fromStart: true }); });
    b.disabled = !(i <= (save.unlocked || 0) || save.complete);
  });
  button(c, 'BACK', menu);
}
function settingsPanel(back) {
  const s = game.settings, c = panel('menu'); c.append(el('h2', '', 'SETTINGS'));
  const row = (label, control) => { const r = el('label', 'row'); r.append(el('span', '', label), control); c.append(r); };
  const select = (key, opts) => { const e = el('select'); for (const o of opts) { const op = el('option', '', o.toUpperCase()); op.value = o; e.append(op); } e.value = s[key]; e.onchange = () => { s[key] = e.value; game.saveSettings(); }; return e; };
  const range = (key, min, max) => { const e = el('input'); e.type = 'range'; e.min = min; e.max = max; e.step = .05; e.value = s[key]; e.oninput = () => { s[key] = Number(e.value); game.saveSettings(); }; return e; };
  const check = key => { const e = el('input'); e.type = 'checkbox'; e.checked = s[key]; e.onchange = () => { s[key] = e.checked; game.saveSettings(); }; return e; };
  row('Graphics quality', select('quality', ['auto', 'low', 'medium', 'high', 'ultra']));
  row('Difficulty', select('difficulty', ['easy', 'normal', 'hard']));
  row('Master volume', range('master', 0, 1)); row('Effects', range('sfx', 0, 1)); row('Music', range('music', 0, 1)); row('Voices', range('voice', 0, 1));
  row('Look sensitivity', range('sens', .3, 2.5)); row('Touch aim assist', check('assist')); row('Hindi subtitles', check('hindi')); row('Camera shake', check('shake'));
  button(c, 'BACK', back, 'primary');
}
function controls(back) {
  const c = panel('menu'); c.append(el('h2', '', 'CONTROLS'));
  const list = touch()
    ? [['Left stick', 'Move / drive'], ['Drag right side', 'Look'], ['FIRE', 'Shoot (hold)'], ['AIM', 'Toggle aim'], ['RUN', 'Toggle sprint / brake'], ['DUCK · COVER', 'Crouch, take cover'], ['USE', 'Interact, enter or leave car'], ['SWAP · HIT · R', 'Weapon, melee, reload']]
    : [['W A S D', 'Move / drive'], ['Mouse', 'Look'], ['Left / right click', 'Shoot / aim'], ['Shift', 'Sprint / handbrake'], ['C · Space', 'Crouch · take cover'], ['E', 'Interact, enter or leave car'], ['R', 'Reload'], ['Q · V', 'Swap weapon · melee'], ['Esc / P', 'Pause']];
  for (const [k, v] of list) { const r = el('div', 'row'); r.append(el('b', '', k), el('span', '', v)); c.append(r); }
  button(c, 'BACK', back, 'primary');
}
export function pause(save) {
  const c = panel('menu'); c.append(el('div', 'kicker', missions[save.mission].title), el('h2', '', 'PAUSED'));
  button(c, 'RESUME', game.resume, 'primary');
  button(c, 'SAVE GAME', () => { game.persist(); toast('Game saved'); game.resume(); });
  button(c, 'RESTART CHECKPOINT', game.restartCheckpoint);
  button(c, 'SETTINGS', () => settingsPanel(() => pause(save)));
  button(c, 'CONTROLS', () => controls(() => pause(save)));
  button(c, 'MAIN MENU', game.quitToMenu);
}
export function death() {
  const c = panel('menu dead'); c.append(el('h2', '', 'MIKHAIL IS DOWN'), el('p', '', 'Use cover. Aim before you fire.'));
  button(c, 'RETRY FROM CHECKPOINT', game.restartCheckpoint, 'primary'); button(c, 'MAIN MENU', game.quitToMenu);
}

// ---------------- cinematics
export function videoCall(lines, done) {
  const c = panel('call'); let i = 0;
  c.append(el('div', 'kicker', 'INCOMING VIDEO CALL'), el('h2', '', 'UNKNOWN NUMBER'));
  audio.ring();
  button(c, 'ANSWER', () => {
    const feed = el('canvas', 'feed'); feed.width = 320; feed.height = 200;
    c.textContent = ''; const who = el('div', 'kicker'), line = el('p', 'line'), hi = el('p', 'hi'); c.append(feed, who, line, hi);
    let ended = false; const x = feed.getContext('2d');
    // A shaky, poorly lit phone picture. The violence itself is never shown.
    (function draw(t) {
      if (!feed.isConnected) return;
      x.fillStyle = '#0d1a22'; x.fillRect(0, 0, 320, 200);
      if (!ended) {
        const dx = Math.sin(t / 130) * 5;
        x.fillStyle = '#20384a'; x.fillRect(30 + dx, 20, 60, 180); x.fillStyle = '#3a5266'; x.beginPath(); x.arc(170 + dx, 88, 38, 0, 7); x.fill(); x.fillRect(125 + dx, 126, 92, 80);
        x.fillStyle = '#2a1a14'; x.beginPath(); x.arc(170 + dx, 74, 42, 3.14, 6.28); x.fill();
        x.fillStyle = '#c84040'; x.fillRect(12, 12, 8, 8); x.fillStyle = '#cfe'; x.font = '11px sans-serif'; x.fillText('LIVE · signal weak', 28, 20);
      } else { x.fillStyle = '#9ab'; x.font = '13px sans-serif'; x.textAlign = 'center'; x.fillText('CALL LOST', 160, 104); }
      for (let n = 0; n < 500; n++) { x.fillStyle = `rgba(200,220,240,${Math.random() * .18})`; x.fillRect(Math.random() * 320, Math.random() * 200, 2, 1); }
      requestAnimationFrame(draw);
    })(0);
    const paint = () => { const d = lines[i]; who.textContent = d.who; line.textContent = d.en; hi.textContent = game.settings.hindi ? d.hi : ''; audio.speak(d.en, d.who); };
    paint();
    button(c, 'NEXT', () => {
      i++;
      if (i < lines.length) return paint();
      if (ended) return done();
      ended = true; audio.hush(); audio.shot('pistol'); document.body.classList.add('blast'); setTimeout(() => document.body.classList.remove('blast'), 400);
      i = lines.length - 1; who.textContent = ''; line.textContent = 'A gunshot. Then silence.'; hi.textContent = '';
    }, 'primary');
  }, 'primary');
}
export function titleCard(act, title, text, sub, done) {
  const c = panel('cine-panel'); c.append(el('div', 'kicker', act), el('h2', '', title), el('p', 'line', text), el('p', 'hi', sub));
  button(c, 'BEGIN', done, 'primary');
}
export function dialogue(lines, hindi, done) {
  if (!lines.length) return done();
  let i = 0; const c = panel('cine-panel'), who = el('div', 'kicker'), line = el('p', 'line'), hi = el('p', 'hi'); c.append(who, line, hi);
  const paint = () => { const d = lines[i]; who.textContent = d.who; line.textContent = d.en; hi.textContent = hindi ? d.hi : ''; audio.speak(d.en, d.who); };
  button(c, 'CONTINUE', () => { if (++i < lines.length) return paint(); audio.hush(); done(); }, 'primary'); paint();
}
export function debrief(title, text, got, total, done) {
  const c = panel('menu'); c.append(el('div', 'kicker', 'MISSION COMPLETE'), el('h2', '', title), el('p', '', text), el('p', 'hi', `Evidence recovered: ${got} of ${total}`));
  button(c, 'NEXT MISSION', done, 'primary');
}
export function choice(title, options, done) {
  const c = panel('menu'); c.append(el('div', 'kicker', 'STORY DECISION'), el('h2', '', title));
  options.forEach((o, i) => button(c, o, () => done(i)));
}
export function ending(name, text, done) {
  const c = panel('menu'); c.append(el('div', 'kicker', 'BLOOD MONEY · ENDING'), el('h1', '', name), el('p', '', text));
  button(c, 'MAIN MENU', done, 'primary');
}

// ---------------- HUD
export function objective(title, text, sub) { $('obj-title').textContent = title; $('obj-text').textContent = text; $('obj-sub').textContent = sub; }
export function hud(h) {
  $('hp').style.width = h.hp + '%'; $('hp-num').textContent = Math.ceil(h.hp);
  $('ammo').textContent = h.reloading ? 'RELOADING' : `${h.mag} / ${h.reserve}`; $('weapon').textContent = h.driving ? `${Math.round(h.speed)} km/h` : h.weapon;
  $('arrow').style.transform = `rotate(${-h.bearing}rad)`; $('dist').textContent = Math.round(h.dist) + ' m';
  $('prompt').textContent = h.prompt; $('cross').hidden = h.driving; $('cross').classList.toggle('tight', h.aim);
  $('boss').hidden = !h.boss; if (h.boss) { $('boss-name').textContent = h.boss.name; $('boss-hp').style.width = h.boss.frac * 100 + '%'; }
  $('vignette').style.opacity = h.hp < 40 ? (40 - h.hp) / 40 : 0;
}
export function hitmarker(strong) { const e = $('hitmark'); e.className = strong ? 'on strong' : 'on'; clearTimeout(e._t); e._t = setTimeout(() => e.className = '', 110); }
export function damage(angle) { const e = $('damage'); e.style.transform = `rotate(${-angle}rad)`; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove('on'), 450); }

// ---------------- input
const { input } = game;
const keys = new Set();
function syncKeys() {
  input.x = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
  input.y = (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
  input.sprint = keys.has('ShiftLeft') || keys.has('ShiftRight');
}
const BIND = { KeyR: 'reload', KeyE: 'use', KeyC: 'crouch', Space: 'cover', KeyQ: 'weapon', KeyV: 'melee', Escape: 'pause', KeyP: 'pause' };
addEventListener('keydown', e => {
  if (game.G.state === 'play' && /Arrow|Space/.test(e.code)) e.preventDefault();
  keys.add(e.code); syncKeys();
  if (!e.repeat && BIND[e.code]) game.action(BIND[e.code]);
});
addEventListener('keyup', e => { keys.delete(e.code); syncKeys(); });
addEventListener('blur', () => { keys.clear(); syncKeys(); input.fire = input.aim = false; });
const locked = () => !!document.pointerLockElement;
addEventListener('mousemove', e => { if (locked() && game.G.state === 'play') { const k = .0022 * game.settings.sens * (input.aim ? .6 : 1); input.look.x += e.movementX * k; input.look.y += e.movementY * k; } });
$('view').addEventListener('pointerdown', e => {
  if (e.pointerType !== 'mouse' || game.G.state !== 'play') return;
  if (!locked()) { document.querySelector('canvas').requestPointerLock?.()?.catch?.(() => {}); return; }
  if (e.button === 0) input.fire = true; if (e.button === 2) input.aim = true;
});
addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') return; if (e.button === 0) input.fire = false; if (e.button === 2) input.aim = false; });
addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('pointerlockchange', () => { if (!locked() && !touch() && game.G.state === 'play') game.action('pause'); });

// Touch: floating joystick, drag-to-look, buttons (fire button also steers the camera).
const stick = $('stick'), knob = $('knob');
let stickId = null, origin = null;
$('move-zone').addEventListener('pointerdown', e => { stickId = e.pointerId; origin = { x: e.clientX, y: e.clientY }; e.target.setPointerCapture(e.pointerId); stick.style.left = e.clientX + 'px'; stick.style.top = e.clientY + 'px'; stick.classList.add('on'); });
$('move-zone').addEventListener('pointermove', e => {
  if (e.pointerId !== stickId) return;
  let dx = e.clientX - origin.x, dy = e.clientY - origin.y; const d = Math.hypot(dx, dy), max = 56;
  if (d > max) { dx *= max / d; dy *= max / d; }
  knob.style.transform = `translate(${dx}px,${dy}px)`; input.x = dx / max; input.y = -dy / max;
});
const endStick = e => { if (e.pointerId !== stickId) return; stickId = null; input.x = input.y = 0; knob.style.transform = ''; stick.classList.remove('on'); };
['pointerup', 'pointercancel'].forEach(n => $('move-zone').addEventListener(n, endStick));
function lookDrag(node, onDown, onUp) {
  let id = null, lx = 0, ly = 0;
  node.addEventListener('pointerdown', e => { e.preventDefault(); id = e.pointerId; lx = e.clientX; ly = e.clientY; node.setPointerCapture(id); onDown?.(); });
  node.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const k = .0058 * game.settings.sens * (input.aim ? .6 : 1); input.look.x += (e.clientX - lx) * k; input.look.y += (e.clientY - ly) * k * .8; lx = e.clientX; ly = e.clientY; });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => node.addEventListener(n, e => { if (e.pointerId === id) { id = null; onUp?.(); } }));
}
lookDrag($('look-zone'));
lookDrag($('t-fire'), () => { input.fire = true; }, () => { input.fire = false; });
for (const b of document.querySelectorAll('[data-act]')) b.addEventListener('pointerdown', e => { e.preventDefault(); game.action(b.dataset.act); });
for (const [id, key] of [['t-aim', 'aim'], ['t-run', 'sprint']]) $(id).addEventListener('pointerdown', e => { e.preventDefault(); input[key] = !input[key]; $(id).classList.toggle('held', input[key]); });

game.start();
game.backdrop();
show('menu');
