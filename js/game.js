import * as THREE from 'three';
import { World, makeCar } from './world.js';
import { LEVELS } from './levels.js';
import { Humanoid } from './humanoid.js';
import { missions, missionDialogues } from './story.js';
import { audio } from './audio.js';
import * as ui from './ui.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = THREE.MathUtils.clamp;
const angleTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const debug = new URLSearchParams(location.search).has('debug');

export const WEAPONS = {
  pistol: { name: 'PM-9 Pistol', mag: 12, rate: .24, dmg: 34, spread: .008, kick: .022, reload: 1.25, pellets: 1, auto: false },
  smg: { name: 'Vityaz SMG', mag: 30, rate: .085, dmg: 19, spread: .024, kick: .013, reload: 1.8, pellets: 1, auto: true },
  shotgun: { name: 'Saiga Shotgun', mag: 8, rate: .7, dmg: 19, spread: .065, kick: .07, reload: 2.2, pellets: 8, auto: false }
};
const freshArsenal = () => ({ pistol: { mag: 12, reserve: 60 } });

// ---------------------------------------------------------------- save
const SAVE = 'bm3_save';
const read = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
export function loadSave() {
  const s = read(SAVE); if (s) return s;
  // carry progress over from the two earlier builds
  const old3 = read('blood-money-3d-campaign'), old2 = read('bm_campaign_v1');
  const a = Number(old3?.missionIndex) || 0, b = Number(old2?.index) || 0;
  if (!old3 && !old2) return null;
  return { mission: clamp(Math.max(a, b), 0, 11), step: 0, choices: { ...(old3?.storyChoices || {}), ...(old2?.choices || {}) }, unlocked: clamp(Math.max(a, b), 0, 11), evidence: [], health: 100, arsenal: freshArsenal(), weapon: 'pistol' };
}

export const settings = Object.assign({ quality: 'auto', sens: 1, assist: true, hindi: true, shake: true, master: .8, sfx: .9, music: .5, voice: .9, difficulty: 'normal' }, read('bm3_settings') || {});
export function saveSettings() { try { localStorage.setItem('bm3_settings', JSON.stringify(settings)); } catch { /* private mode */ } Object.assign(audio.vol, { master: settings.master, sfx: settings.sfx, music: settings.music, voice: settings.voice }); audio.apply(); applyQuality(); }

const TIERS = {
  low: { pixel: .75, shadow: 0, rain: 250, lights: 3, far: 90 },
  medium: { pixel: 1, shadow: 1024, rain: 600, lights: 5, far: 130 },
  high: { pixel: 1.4, shadow: 2048, rain: 1200, lights: 8, far: 180 },
  ultra: { pixel: 2, shadow: 4096, rain: 2200, lights: 12, far: 240 }
};
function autoTier() {
  const mobile = matchMedia('(pointer:coarse)').matches, cores = navigator.hardwareConcurrency || 4, mem = navigator.deviceMemory || 4;
  if (mobile) return cores >= 8 && mem >= 6 ? 'medium' : 'low';
  return cores >= 8 ? 'high' : 'medium';
}

// ---------------------------------------------------------------- renderer
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.75;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('view').appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(62, 1, .1, 300);
const hemi = new THREE.HemisphereLight(); scene.add(hemi);
const sun = new THREE.DirectionalLight(); sun.castShadow = true; scene.add(sun, sun.target);
Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 110 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03;

let tier = TIERS.medium, autoScale = 1, pool = [], rain = null;
function applyQuality() {
  const name = settings.quality === 'auto' ? autoTier() : settings.quality;
  tier = TIERS[name];
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, tier.pixel) * autoScale);
  renderer.shadowMap.enabled = tier.shadow > 0; sun.castShadow = tier.shadow > 0;
  if (tier.shadow && sun.shadow.mapSize.x !== tier.shadow) { sun.shadow.mapSize.set(tier.shadow, tier.shadow); sun.shadow.map?.dispose(); sun.shadow.map = null; }
  camera.far = tier.far;
  pool.forEach(l => scene.remove(l));
  pool = Array.from({ length: tier.lights }, () => { const l = new THREE.PointLight('#fff', 0, 10, 1.6); scene.add(l); return l; });
  if (rain) { scene.remove(rain); rain.geometry.dispose(); }
  const p = new Float32Array(tier.rain * 6);
  for (let i = 0; i < tier.rain; i++) { const x = (Math.random() - .5) * 44, y = Math.random() * 18, z = (Math.random() - .5) * 44; p.set([x, y, z, x + .03, y + .5, z], i * 6); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  rain = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#a8c4e0', transparent: true, opacity: .32 })); rain.frustumCulled = false; scene.add(rain);
  rain.visible = (G.level?.rain || 0) > 0;
  resize();
}
function resize() {
  const w = innerWidth, h = innerHeight; renderer.setSize(w, h);
  camera.aspect = w / h; camera.fov = w < h ? 76 : 62; camera.updateProjectionMatrix();
}
addEventListener('resize', resize);

// ---------------------------------------------------------------- state
export const input = { x: 0, y: 0, look: { x: 0, y: 0 }, fire: false, aim: false, sprint: false };
export const G = { state: 'menu', save: null, level: null, world: null };
let player, enemies = [], allies = [], civilians = [], pickups = [], evidence = [], car = null, marker, fx = [];
let yaw = 0, pitch = 0, camDist = 3.2, shake = 0, clock = 0, saveClock = 0, fpsClock = 0, frames = 0;

const fxGeo = new THREE.SphereGeometry(.05, 6, 5);
function effect(mesh, life, vel) { scene.add(mesh); fx.push({ mesh, life, max: life, vel }); }
function tracer(a, b) {
  const d = b.clone().sub(a), len = d.length();
  const m = new THREE.Mesh(new THREE.BoxGeometry(.018, .018, Math.min(len, 5)), new THREE.MeshBasicMaterial({ color: '#ffd890', transparent: true }));
  const dir = d.normalize(); m.position.copy(a).addScaledVector(dir, Math.min(len, 5) / 2); m.lookAt(b);
  effect(m, .09, dir.multiplyScalar(len > 5 ? (len - 5) / .09 : 0));
}
function sparks(p, color, n = 6, power = 3) {
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(fxGeo, new THREE.MeshBasicMaterial({ color, transparent: true })); m.position.copy(p); effect(m, .2 + Math.random() * .25, V((Math.random() - .5) * power, Math.random() * power * .7, (Math.random() - .5) * power)); }
}
function flash(p) { const m = new THREE.Mesh(fxGeo, new THREE.MeshBasicMaterial({ color: '#ffe2a0', transparent: true })); m.position.copy(p); m.scale.setScalar(3.2); effect(m, .055); }

// ---------------------------------------------------------------- characters
const LOOKS = {
  mikhail: { coat: '#1c2531', pants: '#17191e', shirt: '#8a929c', hair: '#2a1d14', long: true },
  thug: [{ coat: '#4a2226', pants: '#202226', hair: '#111111' }, { coat: '#2e3327', pants: '#2a2c31', hair: '#4a3420', bulk: 1.12 }, { coat: '#3a3d44', pants: '#1b2230', skin: '#8d6248', hair: '#0e0c0a' }],
  police: { coat: '#1f3050', pants: '#151c2c', shirt: '#9db4d8', hat: '#121a2c' },
  daria: { coat: '#4a3b30', pants: '#22252b', hair: '#3a1c10', female: true, long: true },
  sergei: { coat: '#141416', pants: '#141416', shirt: '#d8d4cc', hair: '#6a6460', long: true, bulk: 1.08 },
  civilian: { coat: '#6a5a78', pants: '#343a44', hair: '#201510', female: true },
  boss: { coat: '#e4ddd0', pants: '#d8d0c0', shirt: '#7a1220', hair: '#c8c4bc', skin: '#b08060', hat: '#efe8da', boots: '#3a1a14', long: true, bulk: 1.1 }
};
function actor(look, x, z, weapon, facing = 0) {
  const h = new Humanoid(look); h.group.position.set(x, 0, z); h.group.rotation.y = facing; h.setWeapon(weapon); scene.add(h.group); return h;
}
function makeEnemy(x, z, o = {}) {
  const p = G.world.nearestFree(x, z);
  const boss = !!o.name, look = o.name === 'THE MASTERMIND' ? LOOKS.boss : o.police ? LOOKS.police : LOOKS.thug[(Math.random() * 3) | 0];
  const weapon = o.weapon || (boss ? 'smg' : Math.random() > .72 ? 'smg' : 'pistol');
  const h = actor(look, p.x, p.z, weapon, Math.random() * 6.28);
  if (boss) h.group.scale.setScalar(1.08);
  return { h, pos: h.group.position, hp: o.hp || 100, max: o.hp || 100, boss, name: o.name, weapon, alive: true, state: o.alert ? 'combat' : 'patrol', home: V(p.x, 0, p.z), goal: null, path: [], think: Math.random(), cool: 1.2 + Math.random(), burst: 0, seen: 0, lastSeen: null, peek: 0 };
}

// ---------------------------------------------------------------- mission flow
const m = () => missions[G.save.mission];
function steps() {
  const list = m().steps.map((s, i) => ({ type: s[0], label: s[3], at: G.level.steps[i] }));
  if (G.level.drive) list.unshift({ type: 'drive', label: G.level.drive.label, at: G.level.drive.at });
  return list;
}
function persist() {
  const s = G.save; if (!s || !player) return;
  s.health = Math.round(player.hp); s.arsenal = player.arsenal; s.weapon = player.weapon;
  s.unlocked = Math.max(s.unlocked || 0, s.mission);
  try { localStorage.setItem(SAVE, JSON.stringify(s)); } catch { ui.toast('Saving is blocked in this browser'); }
}
export { persist };

function clearLevel() {
  for (const a of [player?.h, ...enemies.map(e => e.h), ...allies.map(a => a.h), ...civilians.map(c => c.h)]) if (a) scene.remove(a.group);
  for (const o of [...pickups, ...evidence]) scene.remove(o.mesh);
  if (car) scene.remove(car.mesh);
  if (marker) scene.remove(marker);
  fx.forEach(f => scene.remove(f.mesh)); fx = [];
  G.world?.dispose(); enemies = []; allies = []; civilians = []; pickups = []; evidence = []; car = null; player = null; audio.engine(null);
}

function ring(color) {
  const g = new THREE.Group();
  const a = new THREE.Mesh(new THREE.TorusGeometry(.6, .045, 8, 32), new THREE.MeshBasicMaterial({ color })); a.rotation.x = Math.PI / 2; a.position.y = .08; g.add(a);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, 2.4, 24, 1, true), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .09, side: THREE.DoubleSide, depthWrite: false })); b.position.y = 1.2; g.add(b);
  return g;
}

// A live street behind the main menu.
export function backdrop() {
  clearLevel();
  const L = G.level = LEVELS[0], w = G.world = new World(scene, tier); w.bounds = L.bounds; L.build(w); w.finish();
  scene.background = new THREE.Color(L.sky); scene.fog = new THREE.FogExp2(L.sky, L.fog);
  hemi.color.set(L.hemi[0]); hemi.groundColor.set(L.hemi[1]); hemi.intensity = L.hemi[2] * 1.35;
  sun.color.set(L.sun[0]); sun.intensity = L.sun[1]; rain.visible = true;
}
export function loadMission(n, { fromStart = false } = {}) {
  clearLevel();
  const s = G.save; s.mission = clamp(n, 0, 11);
  if (fromStart) { s.step = 0; s.evidence = s.evidence.filter(k => !k.startsWith(s.mission + ':')); }
  const L = G.level = LEVELS[s.mission];
  const w = G.world = new World(scene, tier); w.bounds = L.bounds; L.build(w); w.finish();

  scene.background = new THREE.Color(L.sky); scene.fog = new THREE.FogExp2(L.sky, L.fog);
  hemi.color.set(L.hemi[0]); hemi.groundColor.set(L.hemi[1]); hemi.intensity = L.hemi[2] * 1.35;
  sun.color.set(L.sun[0]); sun.intensity = L.sun[1];
  rain.visible = L.rain > 0; audio.rain(L.rain); audio.root = L.music; audio.intensity = 0;

  const all = steps(); s.step = clamp(s.step || 0, 0, all.length - 1);
  // resume near the last completed objective
  let [sx, sz, facing] = L.spawn;
  if (s.step > 0) { const prev = all[s.step - 1].at; [sx, sz] = prev; facing = Math.PI; }
  const sp = w.nearestFree(sx, sz);
  const arsenal = JSON.parse(JSON.stringify(s.arsenal && Object.keys(s.arsenal).length ? s.arsenal : freshArsenal()));
  for (const k in arsenal) arsenal[k].reserve = Math.max(arsenal[k].reserve, WEAPONS[k].mag * 3);
  player = { h: actor(LOOKS.mikhail, sp.x, sp.z, null, facing), hp: s.health > 30 ? s.health : 100, arsenal, weapon: arsenal[s.weapon] ? s.weapon : 'pistol', crouch: false, cover: null, cool: 0, reload: 0, driving: false, dead: false, hurtAt: 0, stepClock: 0 };
  player.pos = player.h.group.position; player.h.setWeapon(player.weapon);
  yaw = facing; pitch = -.08;

  L.enemies.forEach(([x, z], i) => {
    const boss = L.boss && L.boss.i === i;
    const e = makeEnemy(x, z, { ...(boss ? { name: L.boss.name, hp: L.boss.hp } : {}), police: L.police === 'corrupt' && i % 2 === 0 });
    // enemies next to the resume point were already dealt with
    if (s.step > 0 && !boss && Math.hypot(x - sx, z - sz) < 14) { scene.remove(e.h.group); return; }
    if (L.wave && s.step < 2) { e.h.group.visible = false; e.dormant = true; }
    enemies.push(e);
  });

  L.evidence.forEach(([x, z, name, text], i) => {
    const key = s.mission + ':' + i; if (s.evidence.includes(key)) return;
    const p = w.nearestFree(x, z), g = ring('#ffcf5c'); g.scale.set(.6, .6, .6); g.position.set(p.x, 0, p.z); scene.add(g); evidence.push({ mesh: g, key, name, text });
  });
  for (const [x, z, type] of L.pickups) {
    const p = w.nearestFree(x, z), g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(.5, .24, .34), new THREE.MeshStandardMaterial({ color: type === 'med' ? '#e8e8e8' : '#4a5a34', emissive: type === 'med' ? '#2a5a3a' : '#2a2a0a' })); g.add(body);
    if (type === 'med') for (const [a, b] of [[.22, .07], [.07, .22]]) { const c = new THREE.Mesh(new THREE.BoxGeometry(a, .02, b), new THREE.MeshBasicMaterial({ color: '#d02030' })); c.position.y = .13; g.add(c); }
    g.position.set(p.x, .45, p.z); scene.add(g); pickups.push({ mesh: g, type });
  }
  if (L.car) {
    const mesh = makeCar('#14324a'); const [x, z, r] = L.car; mesh.position.set(x, 0, z); mesh.rotation.y = r;
    if (L.drive && s.step > 0) mesh.position.set(L.drive.at[0], 0, L.drive.at[1]);
    scene.add(mesh); car = { mesh, heading: mesh.rotation.y, speed: 0 };
  }
  // story choices change who stands with Mikhail
  const c = s.choices;
  const ally = (look, weapon, label, dx) => { const p = w.nearestFree(sp.x + dx, sp.z + 1.2); const h = actor(look, p.x, p.z, weapon, facing); allies.push({ h, pos: h.group.position, weapon, label, cool: 1, path: [], think: 0 }); };
  if (s.mission === 1 || (s.mission >= 10 && c[5] === 0)) ally(LOOKS.daria, 'pistol', 'Daria', 1.3);
  if (s.mission === 6 || (s.mission === 11 && c[3] === 0)) ally(LOOKS.sergei, 'smg', 'Sergei', -1.3);
  if (s.mission === 11 && c[10] === 1) ally(LOOKS.police, 'smg', 'Belova\'s officer', 2.4);
  if (L.escort) { const p = w.nearestFree(...L.escort); const h = actor(LOOKS.civilian, p.x, p.z, null); civilians.push({ h }); }
  if (s.mission === 3) { const p = w.nearestFree(-8, -15.5); civilians.push({ h: actor(LOOKS.sergei, p.x, p.z, null) }); }

  marker = ring('#58d7f4'); scene.add(marker);
  persist(); setObjective(); ui.letterbox(false);
}

function setObjective() {
  const all = steps(), s = all[G.save.step]; if (!s) return;
  marker.position.set(s.at[0], 0, s.at[1]);
  ui.objective(m().title, s.label, `${m().act} · ${G.save.step + 1}/${all.length} · ${G.level.name}`);
}

export function beginMission(n, opts) {
  loadMission(n, opts);
  G.state = 'cutscene';
  const L = G.level, mm = m();
  const go = () => { G.state = 'play'; ui.letterbox(false); ui.show('hud'); ui.toast('Objective: ' + steps()[G.save.step].label); };
  if (G.save.step > 0 || (debug && window.__skipIntro)) return go();
  ui.letterbox(true);
  const open = () => ui.titleCard(mm.act, mm.title, mm.intro, settings.hindi ? mm.sub : '', go);
  if (G.save.mission === 0) ui.videoCall(missionDialogues[0], open);
  else open();
}

function advance() {
  const all = steps();
  audio.objective();
  G.save.step++;
  if (G.save.step >= all.length) { G.save.step = all.length - 1; return finishMission(); }
  const L = G.level;
  if (L.wave && G.save.step === all.length - 1) wake();
  if (L.alarm != null && G.save.step >= L.alarm) enemies.forEach(e => alert(e, player.pos));
  persist(); setObjective(); ui.toast('Checkpoint saved · ' + all[G.save.step].label);
}
function wake() {
  let n = 0;
  for (const e of enemies) if (e.dormant) { e.dormant = false; e.h.group.visible = true; alert(e, player.pos); n++; }
  if (n) { audio.radio(); ui.toast('Ambush! Get to cover (C).'); }
}

// Short taunts that let the player uncover the antagonist gradually.
const TAUNTS = { 1: 'A wrong number, officer? There are no wrong numbers.', 3: 'Family dinners. I used to enjoy those. Do not let the soup get cold.', 4: 'You read a dead man\'s file. Tell me, does his name fit you?', 8: 'Now you know whose phone she held. It hurts more with a name, yes?', 9: 'I kept my licence, you know. A detective never stops looking.' };

function finishMission() {
  G.state = 'cutscene'; input.fire = false; audio.engine(null); audio.intensity = 0;
  const n = G.save.mission, mm = m();
  const lines = [...(n === 0 ? [] : missionDialogues[n] || [])];
  if (TAUNTS[n]) lines.push({ who: 'UNKNOWN CALLER', en: TAUNTS[n], hi: '' });
  ui.letterbox(true);
  ui.dialogue(lines, settings.hindi, () => {
    if (n === 11) return chooseEnding();
    ui.debrief(mm.title, mm.outro, G.save.evidence.filter(k => k.startsWith(n + ':')).length, G.level.evidence.length, () => {
      G.save.mission = n + 1; G.save.step = 0; persist(); G.save.health = 100; beginMission(n + 1);
    });
  });
}
const CHOICES = {
  3: ['The ledger copy', ['Trust Sergei with the copy', 'Keep the copy hidden']],
  5: ['A borrowed face', ['Tell Daria the truth', 'Keep the secret for now']],
  10: ['No more ghosts', ['Preserve the evidence chain', 'Protect the ally first']]
};
function storyChoice() {
  const n = G.save.mission, [title, opts] = CHOICES[n];
  G.state = 'cutscene';
  ui.choice(title, opts, i => { G.save.choices[n] = i; G.state = 'play'; ui.show('hud'); advance(); persist(); });
}
export const ghostUnlocked = c => c[3] === 1 && c[5] === 0 && c[10] === 0;
export const ENDINGS = [
  ['The Law', 'At dawn, Mikhail hands the original ledger and Alexei\'s case file to an honest prosecutor. The cartel Don\'s network faces public trial. Mikhail gives Daria his real name and accepts that justice cannot restore Elena, Anya or the detective\'s family.'],
  ['The Family', 'Sergei and the surviving Orlovs disappear before the raids. Mikhail destroys the copy that could expose them, but Anya\'s truth is buried with the family. Daria walks away, knowing the man beside her chose blood over the badge.'],
  ['Blood Money', 'Mikhail rejects the courtroom and settles the score himself. The cartel Don is gone, but the evidence is burned and the city gets no trial. Mikhail leaves Novigrad with revenge fulfilled and his old life waiting for him.'],
  ['The Ghost', 'Mikhail releases the complete proof anonymously, including the records that expose his borrowed identity. The cartel Don\'s network collapses; Mikhail vanishes before either family or police can claim him.']
];
function chooseEnding() {
  const opts = ['Expose the cartel Don — The Law', 'Protect the family — The Family', 'Take revenge — Blood Money'];
  if (ghostUnlocked(G.save.choices)) opts.push('Release every proof — The Ghost');
  ui.choice('The final outcome', opts, i => {
    G.save.choices[11] = i; G.save.complete = true; persist();
    ui.ending(ENDINGS[i][0], ENDINGS[i][1], () => { G.state = 'menu'; backdrop(); ui.show('menu'); });
  });
}

// ---------------------------------------------------------------- player actions
const eye = () => player.pos.clone().setY(player.crouch ? 1.05 : 1.62);
const forward = () => V(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));

export function action(name) {
  if (name === 'pause') { if (G.state === 'play') { G.state = 'paused'; input.fire = false; audio.engine(null); ui.pause(G.save); } else if (G.state === 'paused') resume(); return; }
  if (G.state !== 'play' || player.dead) return;
  if (name === 'reload') reload();
  else if (name === 'crouch') { if (!player.driving) { player.crouch = !player.crouch; player.cover = null; } }
  else if (name === 'cover') takeCover();
  else if (name === 'weapon') { if (player.driving) return; const keys = Object.keys(player.arsenal); player.weapon = keys[(keys.indexOf(player.weapon) + 1) % keys.length]; player.h.setWeapon(player.weapon); player.reload = 0; ui.toast(WEAPONS[player.weapon].name); audio.empty(); }
  else if (name === 'melee') melee();
  else if (name === 'use') use();
}
export function resume() { G.state = 'play'; ui.show('hud'); }
export function restartCheckpoint() { loadMission(G.save.mission); G.state = 'play'; ui.show('hud'); }
export function quitToMenu() { persist(); G.state = 'menu'; audio.hush(); audio.engine(null); backdrop(); ui.show('menu'); }

function reload() {
  const a = player.arsenal[player.weapon], W = WEAPONS[player.weapon];
  if (player.reload > 0 || a.mag >= W.mag || a.reserve <= 0 || player.driving) return;
  player.reload = W.reload; audio.reload();
}
function takeCover() {
  if (player.driving) return;
  if (player.cover) { player.cover = null; player.crouch = false; return; }
  let best = null, bd = 3.2;
  for (const p of G.world.coverPoints) { const d = Math.hypot(p.x - player.pos.x, p.z - player.pos.z); if (d < bd) { bd = d; best = p; } }
  if (!best) return ui.toast('No cover nearby');
  player.cover = best; player.crouch = true;
}
function melee() {
  if (player.driving || player.h.melee > 0) return;
  player.h.melee = 1; audio.punch();
  const f = V(Math.sin(yaw), 0, Math.cos(yaw));
  for (const e of enemies) if (e.alive && !e.dormant) {
    const d = e.pos.clone().sub(player.pos), len = d.length();
    if (len < 1.9 && d.normalize().dot(f) > .4) { damageEnemy(e, e.boss ? 45 : e.state === 'patrol' ? 200 : 70, e.pos.clone().setY(1.4), f); break; }
  }
}
function use() {
  if (player.driving) {
    if (Math.abs(car.speed) > 4) return ui.toast('Slow down before getting out');
    player.driving = false; car.speed = 0; audio.engine(null);
    const side = V(Math.cos(car.heading), 0, -Math.sin(car.heading)).multiplyScalar(1.8);
    const p = G.world.nearestFree(car.mesh.position.x + side.x, car.mesh.position.z + side.z);
    player.pos.set(p.x, 0, p.z); player.h.group.visible = true;
    return;
  }
  for (const e of evidence) if (e.mesh.position.distanceTo(player.pos) < 1.8) {
    scene.remove(e.mesh); evidence.splice(evidence.indexOf(e), 1); G.save.evidence.push(e.key); audio.pickup(); persist();
    return ui.note('EVIDENCE · ' + e.name, e.text);
  }
  const s = steps()[G.save.step], near = Math.hypot(s.at[0] - player.pos.x, s.at[1] - player.pos.z) < 2.6;
  if (car && car.mesh.position.distanceTo(player.pos) < 3.4 && !(near && s.type !== 'drive')) {
    player.driving = true; player.cover = null; player.crouch = false; car.heading = car.mesh.rotation.y; yaw = car.heading;
    ui.toast('Drive: W/S or stick. Use to get out.'); return;
  }
  if (!near) return ui.toast('Nothing to use here');
  if (s.type === 'clear' && enemies.some(e => e.alive)) return ui.toast(`Threats remain: ${enemies.filter(e => e.alive).length}`);
  if (s.type === 'interact' || s.type === 'clear') { if (G.level.wave) wake(); return advance(); }
  if (s.type === 'choice') {
    if (G.save.mission === 11) return enemies.some(e => e.alive && e.boss) ? ui.toast('The Mastermind is still standing') : finishMission();
    return storyChoice();
  }
}

function shoot() {
  const W = WEAPONS[player.weapon], a = player.arsenal[player.weapon];
  if (player.cool > 0 || player.reload > 0 || player.driving || player.h.melee > 0) return;
  if (a.mag <= 0) { audio.empty(); player.cool = .25; return reload(); }
  a.mag--; player.cool = W.rate; player.h.recoil = 1; audio.shot(player.weapon); shake = Math.max(shake, W.kick * 2.4);
  player.h.group.rotation.y = yaw;
  const muzzle = player.h.muzzleWorld(); flash(muzzle);
  const base = forward(), origin = camera.position.clone();
  // start the ray beside the character so walls behind the camera never catch it
  origin.addScaledVector(base, Math.max(0, player.pos.clone().setY(1.5).sub(origin).dot(base)));
  if (settings.assist && matchMedia('(pointer:coarse)').matches) {
    let best = .11, aimAt = null;
    for (const e of enemies) if (e.alive && !e.dormant) { const t = e.pos.clone().setY(1.25).sub(origin); const ang = t.angleTo(base); if (ang < best && G.world.sees(origin, e.pos.clone().setY(1.25))) { best = ang; aimAt = t.normalize(); } }
    if (aimAt) base.copy(aimAt);
  }
  const spread = W.spread * (input.aim ? .45 : 1) * (player.crouch ? .7 : 1);
  for (let i = 0; i < W.pellets; i++) {
    const dir = base.clone().add(V((Math.random() - .5) * spread * 2, (Math.random() - .5) * spread * 2, (Math.random() - .5) * spread * 2)).normalize();
    let dist = G.world.raycast(origin, dir, 90), target = null, head = false;
    for (const e of enemies) if (e.alive && !e.dormant) {
      const hit = hitTest(origin, dir, e, dist);
      if (hit) { dist = hit.t; target = e; head = hit.head; }
    }
    const end = origin.clone().addScaledVector(dir, dist);
    // the muzzle must also have a clear line, otherwise the round strikes the cover
    const toEnd = end.clone().sub(muzzle), len = toEnd.length(); toEnd.normalize();
    const block = G.world.raycast(muzzle, toEnd, len);
    if (block < len - .25) { const p = muzzle.clone().addScaledVector(toEnd, block); tracer(muzzle, p); sparks(p, '#c8b090', 3); continue; }
    tracer(muzzle, end);
    if (target) damageEnemy(target, W.dmg * (head ? 2.4 : 1), end, dir, head); else if (dist < 90) { sparks(end, '#d8c8a0', 3); if (i === 0) audio.impact(); }
  }
  pitch = clamp(pitch + W.kick * (input.aim ? .6 : 1), -.9, .75); yaw += (Math.random() - .5) * W.kick * .5;
  // gunfire draws attention
  for (const e of enemies) if (e.alive && !e.dormant && e.state !== 'combat' && e.pos.distanceTo(player.pos) < 26) { e.state = 'investigate'; e.lastSeen = player.pos.clone(); e.path = G.world.path(e.pos, player.pos); }
}
// Ray against a head sphere and a torso/leg cylinder.
function hitTest(o, d, e, max) {
  const low = e.h.look && e.crouched;
  const headC = e.pos.clone().setY(low ? 1.3 : 1.73), t = headC.clone().sub(o).dot(d);
  if (t > 0 && t < max && o.clone().addScaledVector(d, t).distanceTo(headC) < .17) return { t, head: true };
  const dx = o.x - e.pos.x, dz = o.z - e.pos.z, A = d.x * d.x + d.z * d.z, B = 2 * (dx * d.x + dz * d.z), C = dx * dx + dz * dz - .1;
  const disc = B * B - 4 * A * C; if (disc < 0 || A < 1e-6) return null;
  const t2 = (-B - Math.sqrt(disc)) / (2 * A), y = o.y + d.y * t2;
  return t2 > 0 && t2 < max && y > 0 && y < (low ? 1.2 : 1.62) ? { t: t2, head: false } : null;
}
function alert(e, at) { if (!e.alive) return; if (e.state !== 'retreat') e.state = 'combat'; e.lastSeen = at.clone(); e.seen = Math.max(e.seen, .3); }
function damageEnemy(e, dmg, point, dir, head) {
  e.hp -= dmg; e.h.hit = 1; audio.hit(); ui.hitmarker(e.hp <= 0 || head); sparks(point, '#8a1016', head ? 10 : 6, 2.2);
  alert(e, player.pos);
  for (const o of enemies) if (o !== e && !o.dormant && o.pos.distanceTo(e.pos) < 12) alert(o, player.pos);
  if (e.hp <= 0) {
    e.alive = false; e.h.die(V(Math.sin(e.h.group.rotation.y), 0, Math.cos(e.h.group.rotation.y)).dot(dir) < 0);
    const a = player.arsenal[e.weapon]; if (a) a.reserve += e.weapon === 'smg' ? 18 : 8; else player.arsenal[e.weapon] = { mag: WEAPONS[e.weapon].mag, reserve: WEAPONS[e.weapon].mag };
    if (e.boss) { ui.toast(e.name + ' is down'); audio.objective(); }
  } else if (!e.boss) e.pos.addScaledVector(V(dir.x, 0, dir.z), .1);
}
function hurtPlayer(dmg, from) {
  if (player.dead || (debug && window.__god)) return;
  const k = { easy: .6, normal: 1, hard: 1.5 }[settings.difficulty];
  player.hp -= dmg * k * (player.driving ? .35 : 1); player.hurtAt = clock; audio.hurt(); ui.damage(Math.atan2(from.x - player.pos.x, from.z - player.pos.z) - yaw);
  shake = .08;
  if (player.hp <= 0) {
    player.hp = 0; player.dead = true; player.h.die(true); input.fire = false; audio.engine(null);
    setTimeout(() => { if (player?.dead) { G.state = 'dead'; ui.death(); } }, 1400);
  }
}

// ---------------------------------------------------------------- AI
function moveAlong(a, dt, speed) {
  if (!a.path.length) return 0;
  const p = a.path[0], dx = p.x - a.pos.x, dz = p.z - a.pos.z, d = Math.hypot(dx, dz);
  if (d < .25) { a.path.shift(); return speed; }
  a.pos.x += dx / d * Math.min(d, speed * dt); a.pos.z += dz / d * Math.min(d, speed * dt);
  G.world.collide(a.pos, .3);
  a.moveAngle = Math.atan2(dx, dz);
  return speed;
}
const turn = (h, target, dt, rate = 9) => { h.group.rotation.y += angleTo(h.group.rotation.y, target) * Math.min(1, dt * rate); };
function shootAt(a, targetPos, crouched, dmg, spread) {
  const muzzle = a.h.muzzleWorld(); flash(muzzle); a.h.recoil = 1; audio.shot(a.weapon, a.pos.distanceTo(player.pos));
  const aim = targetPos.clone().setY(crouched ? .85 : 1.25).add(V((Math.random() - .5) * spread, (Math.random() - .5) * spread, (Math.random() - .5) * spread));
  const dir = aim.clone().sub(muzzle), len = dir.length(); dir.normalize();
  const reach = G.world.raycast(muzzle, dir, len);
  const end = muzzle.clone().addScaledVector(dir, reach);
  tracer(muzzle, end);
  if (reach < len - .1) { sparks(end, '#d8c8a0', 2); return false; }
  const miss = aim.distanceTo(targetPos.clone().setY(crouched ? .85 : 1.25));
  return miss < .42;
}
function pickCover(e, threat) {
  let best = null, score = 1e9;
  for (const p of G.world.coverPoints) {
    const d = Math.hypot(p.x - e.pos.x, p.z - e.pos.z); if (d > 11) continue;
    const td = Math.hypot(p.x - threat.x, p.z - threat.z); if (td < 5 || td > 22) continue;
    // cover must block a crouching shooter from the threat
    if (G.world.sees(V(p.x, .8, p.z), V(threat.x, 1.4, threat.z))) continue;
    if (enemies.some(o => o !== e && o.alive && o.goal && Math.hypot(o.goal.x - p.x, o.goal.z - p.z) < 1)) continue;
    const sc = d + Math.abs(td - 11) * .5; if (sc < score) { score = sc; best = p; }
  }
  return best;
}
function updateEnemy(e, dt) {
  if (!e.alive) { e.h.update(dt); return; }
  if (e.dormant) return;
  const to = player.pos, d = e.pos.distanceTo(to);
  e.think -= dt; e.cool -= dt;
  const eyes = e.pos.clone().setY(1.6), target = to.clone().setY(player.crouch ? 1.0 : 1.5);
  if (e.think <= 0) {
    e.think = .22 + Math.random() * .1;
    const facing = V(Math.sin(e.h.group.rotation.y), 0, Math.cos(e.h.group.rotation.y));
    const inView = d < (player.crouch ? 13 : 22) && (e.state !== 'patrol' || d < 4 || facing.dot(to.clone().sub(e.pos).normalize()) > .35);
    e.visible = !player.dead && inView && d < 32 && G.world.sees(eyes, target);
    if (e.visible) { e.lastSeen = to.clone(); }
  }
  e.seen = e.visible ? Math.min(1, e.seen + dt * (d < 8 ? 2.5 : 1.1)) : Math.max(0, e.seen - dt * .3);
  if (e.state === 'patrol' && e.seen >= .7) { e.state = 'combat'; audio.radio(); for (const o of enemies) if (!o.dormant && o.pos.distanceTo(e.pos) < 14) alert(o, to); }
  if (e.state === 'combat' && !e.boss && e.hp < e.max * .35 && !e.fled) { e.fled = true; e.state = 'retreat'; e.retreat = 4; e.path = []; }

  let speed = 0, aim = false, crouch = false;
  if (e.state === 'patrol') {
    if (G.level.patrol && !e.path.length && e.think > .2 && Math.random() < .01) e.path = G.world.path(e.pos, { x: e.home.x + (Math.random() - .5) * 9, z: e.home.z + (Math.random() - .5) * 9 });
    speed = moveAlong(e, dt, 1.1); if (speed) turn(e.h, e.moveAngle, dt);
  } else if (e.state === 'investigate') {
    speed = moveAlong(e, dt, 2.1); aim = true;
    if (speed) turn(e.h, e.moveAngle, dt);
    else { e.h.group.rotation.y += dt * 1.2; e.wait = (e.wait || 0) + dt; if (e.wait > 4) { e.state = 'patrol'; e.wait = 0; e.path = G.world.path(e.pos, e.home); } }
    if (e.seen > .4) e.state = 'combat';
  } else if (e.state === 'retreat') {
    e.retreat -= dt;
    if (!e.path.length) { const away = e.pos.clone().sub(to).setY(0).normalize().multiplyScalar(9).add(e.pos); const c = pickCover(e, to) || G.world.nearestFree(away.x, away.z); e.goal = c; e.path = G.world.path(e.pos, c); }
    speed = moveAlong(e, dt, 3.8); if (speed) turn(e.h, e.moveAngle, dt); else crouch = true;
    if (e.retreat <= 0) { e.state = 'combat'; e.path = []; }
  } else { // combat
    const threat = e.lastSeen || to;
    e.repath = (e.repath || 0) - dt;
    if (e.repath <= 0) {
      e.repath = 2.5 + Math.random() * 2;
      let goal = null;
      if (e.boss && e.hp < e.max * .5) goal = G.world.nearestFree(to.x + (Math.random() - .5) * 12, to.z + (Math.random() - .5) * 12);
      else if (!e.visible && Math.random() > .35) goal = threat;
      else goal = pickCover(e, threat) || (d > 12 ? threat : G.world.nearestFree(e.pos.x + (Math.random() - .5) * 6, e.pos.z + (Math.random() - .5) * 6));
      e.goal = goal; e.path = G.world.path(e.pos, goal);
    }
    if (d < 5 && e.visible) e.path = [];
    speed = moveAlong(e, dt, e.boss ? 3.1 : 2.9);
    e.peek -= dt; if (e.peek < -2.2) e.peek = 1.6 + Math.random();
    crouch = !speed && !e.boss && e.peek < 0 && !!e.goal;
    aim = !crouch;
    turn(e.h, speed && !e.visible ? e.moveAngle : Math.atan2(threat.x - e.pos.x, threat.z - e.pos.z), dt);
    if (e.visible && !crouch && e.cool <= 0 && d < 30 && !player.dead) {
      if (e.burst <= 0) e.burst = e.weapon === 'smg' ? 4 : 1 + (Math.random() > .6);
      const spread = .5 + d * .045 + (input.sprint ? .8 : 0);
      if (shootAt(e, to, player.crouch, 0, spread)) hurtPlayer(e.boss ? 11 : e.weapon === 'smg' ? 6 : 9, e.pos);
      e.burst--; e.cool = e.burst > 0 ? (e.weapon === 'smg' ? .13 : .42) : (e.boss ? .8 : 1.3) + Math.random();
    }
    if (d < 1.5 && e.cool <= 0 && !player.dead) { e.h.melee = 1; audio.punch(); hurtPlayer(12, e.pos); e.cool = 1.5; }
  }
  e.crouched = crouch;
  const pitchTo = Math.atan2(target.y - 1.45, d);
  e.h.update(dt, { speed, aim, crouch, pitch: pitchTo });
}
function updateAlly(a, dt, i) {
  a.think -= dt; a.cool -= dt;
  if (a.think <= 0) {
    a.think = .5;
    a.target = enemies.filter(e => e.alive && !e.dormant && e.state === 'combat' && e.pos.distanceTo(a.pos) < 22 && G.world.sees(a.pos.clone().setY(1.5), e.pos.clone().setY(1.3))).sort((x, y) => x.pos.distanceTo(a.pos) - y.pos.distanceTo(a.pos))[0];
    const d = a.pos.distanceTo(player.pos);
    if (d > 24) { const p = G.world.nearestFree(player.pos.x + 1.2, player.pos.z + 1.2); a.pos.set(p.x, 0, p.z); a.path = []; }
    else if (d > 4) a.path = G.world.path(a.pos, { x: player.pos.x + (i ? -1.6 : 1.6), z: player.pos.z + 1 }); else a.path = [];
  }
  const speed = moveAlong(a, dt, a.pos.distanceTo(player.pos) > 9 ? 5.5 : 3);
  const t = a.target;
  if (t && t.alive) {
    turn(a.h, Math.atan2(t.pos.x - a.pos.x, t.pos.z - a.pos.z), dt);
    if (a.cool <= 0) { a.cool = .9 + Math.random(); if (shootAt(a, t.pos, t.crouched, 0, .8)) { t.hp -= 15; t.h.hit = 1; if (t.hp <= 0) { t.alive = false; t.h.die(); } } }
  } else if (speed) turn(a.h, a.moveAngle, dt);
  a.h.update(dt, { speed, aim: !!t });
}

// ---------------------------------------------------------------- update
function updatePlayer(dt) {
  const P = player, W = WEAPONS[P.weapon];
  yaw -= input.look.x; pitch = clamp(pitch - input.look.y, -.9, .75); input.look.x = input.look.y = 0;
  P.cool -= dt;
  if (P.dead) { P.h.update(dt); return; }
  if (P.reload > 0) { P.reload -= dt; if (P.reload <= 0) { const a = P.arsenal[P.weapon], n = Math.min(W.mag - a.mag, a.reserve); a.mag += n; a.reserve -= n; } }
  if (input.fire) { shoot(); if (!W.auto) input.fire = false; }
  if (clock - P.hurtAt > 6 && P.hp < 60) P.hp = Math.min(60, P.hp + dt * 6);

  if (P.driving) return drive(dt);
  let ix = input.x, iy = input.y; const mag = Math.min(1, Math.hypot(ix, iy));
  let speed = 0;
  if (mag > .12) {
    if (P.cover) { P.cover = null; }
    const sprint = input.sprint && iy > .3 && !input.aim && P.reload <= 0;
    if (sprint) P.crouch = false;
    speed = (sprint ? 6.4 : P.crouch ? 1.9 : input.aim ? 2.2 : 3.9) * mag;
    const f = V(Math.sin(yaw), 0, Math.cos(yaw)), r = V(-Math.cos(yaw), 0, Math.sin(yaw));
    const move = f.multiplyScalar(iy).addScaledVector(r, ix).normalize();
    P.pos.addScaledVector(move, speed * dt); G.world.collide(P.pos, .34);
    const shooting = input.aim || input.fire || P.cool > -1.2;
    turn(P.h, shooting && !sprint ? yaw : Math.atan2(move.x, move.z), dt, 12);
    P.stepClock -= dt * speed; if (P.stepClock <= 0) { audio.footstep(speed > 4.5); P.stepClock = 2; }
  } else if (P.cover) {
    const dx = P.cover.x - P.pos.x, dz = P.cover.z - P.pos.z, d = Math.hypot(dx, dz);
    if (d > .08) { speed = 4; P.pos.x += dx / d * Math.min(d, 4 * dt); P.pos.z += dz / d * Math.min(d, 4 * dt); G.world.collide(P.pos, .34); }
  }
  const aiming = input.aim || P.cool > -1.2;
  if (aiming && mag <= .12) turn(P.h, yaw, dt, 14);
  P.h.update(dt, { speed, sprint: speed > 4.5, crouch: P.crouch && !(input.aim || P.cool > -.5), aim: aiming, pitch, reload: P.reload > 0 ? 1 - P.reload / W.reload : null });
}
function drive(dt) {
  const c = car, throttle = input.y, steer = input.x;
  if (Math.abs(throttle) > .1) c.speed += throttle * (throttle * c.speed < 0 ? 24 : 11) * dt; else c.speed *= Math.exp(-dt * .9);
  c.speed = clamp(c.speed, -7, 19);
  if (input.sprint) c.speed *= Math.exp(-dt * 3);
  c.heading -= steer * clamp(c.speed / 7, -1, 1) * 1.7 * dt;
  const f = V(Math.sin(c.heading), 0, Math.cos(c.heading));
  c.mesh.position.addScaledVector(f, c.speed * dt);
  for (const off of [1.45, -1.45]) {
    const p = c.mesh.position.clone().addScaledVector(f, off), before = p.clone();
    if (G.world.collide(p, 1.02)) { c.mesh.position.add(p.sub(before)); if (Math.abs(c.speed) > 4) { audio.crash(); shake = .1; sparks(before.setY(.7), '#ffc060', 8); } c.speed *= .45; }
  }
  for (const e of enemies) if (e.alive && !e.dormant && Math.abs(c.speed) > 4 && e.pos.distanceTo(c.mesh.position) < 2.1) damageEnemy(e, Math.abs(c.speed) * 12, e.pos.clone().setY(1), f.clone().multiplyScalar(Math.sign(c.speed)));
  c.mesh.rotation.y = c.heading; c.mesh.userData.wheels.forEach((w, i) => { w.rotation.order = 'YXZ'; w.rotation.x += c.speed * dt / .36; if (i % 2) w.rotation.y = -steer * .45; });
  player.pos.copy(c.mesh.position); player.h.group.rotation.y = c.heading; player.h.group.visible = false;
  yaw += angleTo(yaw, c.heading) * Math.min(1, dt * 3);
  audio.engine(c.speed);
}
function updateCamera(dt) {
  const P = player, portrait = camera.aspect < 1;
  const aim = input.aim && !P.driving;
  const dist = P.driving ? (portrait ? 9 : 7.2) : aim ? 1.75 : portrait ? 4 : 3.1;
  camDist += (dist - camDist) * Math.min(1, dt * 10);
  const f = forward(), right = V(-Math.cos(yaw), 0, Math.sin(yaw));
  const pivot = P.pos.clone().setY(P.driving ? 2.1 : P.crouch && !aim ? 1.35 : 1.7);
  const side = P.driving ? 0 : portrait ? .35 : .62;
  const offset = right.multiplyScalar(side).addScaledVector(f, -camDist);
  const len = offset.length(), dir = offset.normalize();
  const clear = Math.max(.35, G.world.raycast(pivot, dir, len + .25) - .25);
  camera.position.copy(pivot).addScaledVector(dir, Math.min(len, clear));
  if (shake > .001 && settings.shake) { camera.position.x += (Math.random() - .5) * shake; camera.position.y += (Math.random() - .5) * shake; shake *= Math.exp(-dt * 12); }
  camera.lookAt(camera.position.clone().add(f));
}
function updateAmbient(dt) {
  const p = player ? player.pos : V();
  G.world.update(dt, clock, p);
  // a small pool of real lights follows the player
  const near = [...G.world.lights].sort((a, b) => a.pos.distanceToSquared(p) - b.pos.distanceToSquared(p));
  pool.forEach((l, i) => { const s = near[i]; if (s) { l.position.copy(s.pos); l.color.copy(s.color); l.intensity = s.intensity; l.distance = s.dist; } else l.intensity = 0; });
  sun.position.set(p.x - 18, 34, p.z + 16); sun.target.position.copy(p);
  if (rain.visible) { rain.position.set(p.x, -((clock * 14) % 9), p.z); rain.scale.y = 1.5; }
  for (let i = fx.length - 1; i >= 0; i--) {
    const f = fx[i]; f.life -= dt;
    if (f.vel) { f.mesh.position.addScaledVector(f.vel, dt); if (f.mesh.geometry === fxGeo) f.vel.y -= 9 * dt; }
    f.mesh.material.opacity = clamp(f.life / f.max * 1.5, 0, 1);
    if (f.life <= 0) { scene.remove(f.mesh); if (f.mesh.geometry !== fxGeo) f.mesh.geometry.dispose(); f.mesh.material.dispose(); fx.splice(i, 1); }
  }
}

export function step(dt) {
  clock += dt;
  if (G.state === 'play') {
    updatePlayer(dt);
    enemies.forEach(e => updateEnemy(e, dt));
    // keep characters from stacking
    const bodies = [player, ...enemies.filter(e => e.alive && !e.dormant), ...allies];
    for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) {
      const a = bodies[i].pos, b = bodies[j].pos, dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz);
      if (d > .001 && d < .6 && !player.driving) { const k = (.6 - d) / d / 2; b.x += dx * k; b.z += dz * k; if (i) { a.x -= dx * k; a.z -= dz * k; } }
    }
    allies.forEach((a, i) => updateAlly(a, dt, i));
    civilians.forEach(c => { c.h.update(dt, { crouch: enemies.some(e => e.alive && e.state === 'combat') }); c.h.group.rotation.y = Math.atan2(player.pos.x - c.h.group.position.x, player.pos.z - c.h.group.position.z); });

    for (const p of [...pickups]) {
      p.mesh.rotation.y += dt * 1.5;
      if (Math.hypot(p.mesh.position.x - player.pos.x, p.mesh.position.z - player.pos.z) > 1.1 || player.driving) continue;
      if (p.type === 'med') { if (player.hp >= 100) continue; player.hp = Math.min(100, player.hp + 45); ui.toast('First aid +45'); }
      else {
        const k = p.type === 'ammo' ? player.weapon : p.type, W = WEAPONS[k];
        if (player.arsenal[k]) player.arsenal[k].reserve += W.mag * 2; else { player.arsenal[k] = { mag: W.mag, reserve: W.mag * 2 }; player.weapon = k; player.h.setWeapon(k); }
        ui.toast(W.name + ' ammunition');
      }
      audio.pickup(); scene.remove(p.mesh); pickups.splice(pickups.indexOf(p), 1);
    }
    const all = steps(), s = all[G.save.step];
    const dist = Math.hypot(s.at[0] - player.pos.x, s.at[1] - player.pos.z);
    if (s.type === 'reach' && dist < 2.4 && !player.driving) advance();
    else if (s.type === 'drive' && dist < 4.5 && player.driving) { car.speed *= .3; advance(); }
    else if (s.type === 'clear' && dist < 3 && !enemies.some(e => e.alive)) advance();

    const fighting = enemies.some(e => e.alive && !e.dormant && e.state === 'combat');
    audio.intensity = fighting ? 1 : 0;
    saveClock += dt; if (saveClock > 8) { saveClock = 0; persist(); }
    marker.rotation.y += dt; marker.visible = true;
    updateHud(dist);
  } else if (G.state === 'dead' || G.state === 'cutscene') {
    player?.h.update(dt); enemies.forEach(e => { if (!e.alive) e.h.update(dt); else if (!e.dormant) e.h.update(dt, {}); }); allies.forEach(a => a.h.update(dt, {})); civilians.forEach(c => c.h.update(dt, {}));
  }
  if (!player) {
    camera.position.set(2.5 + Math.sin(clock * .07) * 1.5, 2.6, 18 - (clock * .5) % 30); camera.lookAt(0, 2.2, camera.position.z - 14); updateAmbient(dt); return;
  }
  if (G.state === 'cutscene') { const a = clock * .16 + player.h.group.rotation.y; camera.position.set(player.pos.x + Math.sin(a) * 3.4, 1.9, player.pos.z + Math.cos(a) * 3.4); camera.position.lerp(player.pos.clone().setY(1.5), clamp(1 - G.world.raycast(player.pos.clone().setY(1.5), camera.position.clone().sub(player.pos.clone().setY(1.5)).normalize(), 3.4) / 3.4, 0, .85)); camera.lookAt(player.pos.x, 1.35, player.pos.z); }
  else if (G.state !== 'paused') updateCamera(dt);
  if (G.state !== 'paused') updateAmbient(dt);
}

function updateHud(dist) {
  const a = player.arsenal[player.weapon];
  const to = marker.position.clone().sub(player.pos);
  const boss = enemies.find(e => e.boss && e.alive && !e.dormant && (e.state === 'combat' || e.pos.distanceTo(player.pos) < 18));
  let prompt = '';
  const s = steps()[G.save.step];
  if (player.driving) prompt = 'USE · leave vehicle';
  else if (evidence.some(e => e.mesh.position.distanceTo(player.pos) < 1.8)) prompt = 'USE · collect evidence';
  else if (dist < 2.6 && s.type !== 'reach' && s.type !== 'drive') prompt = 'USE · ' + s.label;
  else if (car && car.mesh.position.distanceTo(player.pos) < 3.4) prompt = 'USE · drive';
  ui.hud({
    hp: player.hp, mag: a.mag, reserve: a.reserve, weapon: WEAPONS[player.weapon].name, reloading: player.reload > 0,
    bearing: angleTo(yaw, Math.atan2(to.x, to.z)), dist, prompt, crouch: player.crouch, aim: input.aim, driving: player.driving, speed: car ? Math.abs(car.speed) * 3.6 : 0,
    boss: boss ? { name: boss.name, frac: Math.max(0, boss.hp / boss.max) } : null, enemies: enemies.filter(e => e.alive && !e.dormant).length
  });
}

// ---------------------------------------------------------------- loop
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const raw = (now - last) / 1000; last = now;
  if (!G.world) return;
  step(Math.min(raw, .05));
  renderer.render(scene, camera);
  // lower the resolution automatically if the device cannot keep up
  if (settings.quality === 'auto' && G.state === 'play' && !document.hidden) {
    fpsClock += raw; frames++;
    if (fpsClock > 4) {
      const fps = frames / fpsClock; fpsClock = frames = 0;
      const next = fps < 27 ? Math.max(.55, autoScale - .15) : fps > 55 ? Math.min(1, autoScale + .1) : autoScale;
      if (next !== autoScale) { autoScale = next; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, tier.pixel) * autoScale); resize(); }
    }
  }
}
export function start() {
  applyQuality();
  Object.assign(audio.vol, { master: settings.master, sfx: settings.sfx, music: settings.music, voice: settings.voice });
  requestAnimationFrame(frame);
}
document.addEventListener('visibilitychange', () => { if (document.hidden && G.state === 'play') action('pause'); });
addEventListener('pagehide', persist);

if (debug) window.BM = {
  G, input, step, action, loadMission, beginMission,
  get player() { return player; }, get enemies() { return enemies; }, get car() { return car; }, get marker() { return marker; }, get allies() { return allies; },
  steps, renderer, scene, camera,
  look(y, p) { yaw = y; pitch = p; }, get yaw() { return yaw; },
  draw() { renderer.render(scene, camera); }
};
