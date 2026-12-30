// Twelve hand-laid environments. +z is "behind" the start, the player advances toward -z.
import { mat } from './world.js';

// ---- shared pieces
function street(w, o = {}) {
  const { x, z } = w.bounds;
  w.ground(o.ground || 'concrete', o.groundColor || '#585c60', o.wet ? .5 : .9, o.wet ? .15 : 0);
  w.road(0, 0, 9, z * 2);
  for (const s of [-1, 1]) {
    w.sidewalk(s * 6.2, 0, 3.4, z * 2);
    let zz = -z, i = s > 0 ? 3 : 0;
    while (zz < z - 6) {
      const len = 9 + w.r() * 5, h = 8 + w.r() * 9;
      if (!(o.gaps || []).some(g => g[0] === s && zz < g[2] && zz + len > g[1]))
        w.building(s * (x + 3), zz + len / 2, 7, len - .5, h, s > 0 ? 'x-' : 'x+', {
          color: (o.colors || ['#b9a9a0', '#8f9aa6', '#a5998a', '#7f8b86'])[i % 4], tex: i % 3 === 2 ? 'plaster' : 'brick',
          shop: o.shops && i % 2 === 0 ? o.shops[i % o.shops.length] : null, signColor: ['#ff5c72', '#6fe0ff', '#ffc35c'][i % 3]
        });
      zz += len; i++;
    }
  }
  for (let zz = -z + 8, i = 0; zz < z; zz += 14, i++) w.streetlight((i % 2 ? 1 : -1) * 5, zz, o.lamp || '#ffc98a');
}
// Walls with door gaps. doors: list of [side('n'|'s'|'e'|'w'), offset, width]
function room(w, cx, cz, W, D, h, doors = [], tex = 'plaster', color = '#9c968c') {
  const m = mat(tex, color);
  const side = (name, len, place) => {
    const gaps = doors.filter(d => d[0] === name).map(d => [d[1] - d[2] / 2, d[1] + d[2] / 2]).sort((a, b) => a[0] - b[0]);
    let a = -len / 2;
    for (const [g0, g1] of [...gaps, [len / 2, len / 2]]) {
      if (g0 - a > .05) place(a, g0);
      a = g1;
    }
    for (const [g0, g1] of gaps) { const [x, z] = name === 'n' || name === 's' ? [cx + (g0 + g1) / 2, cz + (name === 'n' ? -D / 2 : D / 2)] : [cx + (name === 'w' ? -W / 2 : W / 2), cz + (g0 + g1) / 2]; const ns = name === 'n' || name === 's'; w.box(ns ? g1 - g0 : .35, h - 2.6, ns ? .35 : g1 - g0, m, x, 2.6 + (h - 2.6) / 2, z); }
  };
  for (const [name, s] of [['n', -1], ['s', 1]]) side(name, W, (a, b) => w.wall(cx + a, cz + s * D / 2, cx + b, cz + s * D / 2, h, m));
  for (const [name, s] of [['w', -1], ['e', 1]]) side(name, D, (a, b) => w.wall(cx + s * W / 2, cz + a, cx + s * W / 2, cz + b, h, m));
}
const floor = (w, x, z, W, D, tex, color) => w.box(W, .03, D, mat(tex, color, { roughness: .55 }), x, .02, z);
function pillars(w, xs, zs, h = 5) { for (const x of xs) for (const z of zs) w.block(.7, h, .7, mat('concrete', '#8d8f92'), x, z); }
function ceilingLamps(w, pts, color = '#ffd7a0', i = 24) { for (const [x, z] of pts) { w.box(.9, .08, .3, mat(null, '#111', { emissive: color, emissiveIntensity: 3 }), x, 3.6, z); w.box(.02, .6, .02, mat(null, '#222222'), x, 3.95, z); w.lamp(x, 3.3, z, color, i, 13); } }

const NIGHT = { sky: '#0a1220', fog: .017, hemi: ['#8fabd0', '#1d2026', 1.1], sun: ['#9db8ff', 1.1] };
const INDOOR = { sky: '#07090d', fog: .012, hemi: ['#c9c2b4', '#34302b', 1.25], sun: ['#cfd8e8', .7] };

export const LEVELS = [
  { // 01 — apartment, drive, crime-scene courtyard
    name: 'Novigrad · Veter Street', ...NIGHT, rain: 1, bounds: { x: 16, z: 62 }, car: [3, 36, Math.PI], music: 41,
    spawn: [-10.5, 52, Math.PI / 2], steps: [[2, -18], [-10, -38], [-6, -40]],
    drive: { at: [2, -16], label: 'Drive to Anya\'s apartment block' },
    enemies: [[-9, -46], [8, -34], [10, -52], [-3, -56]], wave: true,
    evidence: [[-12.5, 56.5, 'Family photograph', 'Elena, Pavel and a younger man who no longer officially exists.'], [-8, -41, 'Spent casing', 'A 9 mm casing with a police armoury stamp.'], [11, -24, 'Delivery docket', 'A night delivery signed by an evidence contractor.']],
    pickups: [[-12, -30, 'med'], [11, -44, 'ammo'], [6, -12, 'smg']],
    build(w) {
      street(w, { wet: true, shops: ['АПТЕКА · 24', 'KOFE', 'LOMBARD'], gaps: [[-1, 40, 62], [-1, -54, -28]] });
      // Mikhail's apartment
      floor(w, -11.5, 52, 8, 11, 'wood', '#a07c5e'); room(w, -11.5, 52, 8, 11, 3.6, [['e', 0, 1.8]], 'plaster', '#8c8478');
      w.sofa(-12.2, 49, '#2f3a48'); w.table(-9.8, 55, false); w.shelf(-14.8, 53, .6, 3, 'files'); w.desk(-12.6, 57);
      w.box(.06, 1.3, 2.2, mat(null, '#16304a', { emissive: '#1d4a70', emissiveIntensity: .9 }), -15.3, 1.9, 49.5); w.lamp(-11.5, 3, 52, '#ffbd78', 22, 9);
      // Courtyard of the apartment block
      floor(w, -10, -41, 12, 24, 'concrete', '#77777a');
      w.building(-20, -41, 7, 26, 15, 'x+', { tex: 'plaster', color: '#8d877d' });
      room(w, -11, -38, 7, 7, 3.4, [['e', 0, 2], ['s', 1, 1.8]], 'plaster', '#8a8378'); w.sofa(-12.5, -40, '#514034'); w.table(-9.6, -36, false); w.lamp(-11, 3, -38, '#ffcf96', 20, 9);
      w.crimeScene(-9.5, -38.5);
      w.parkedCar(8, -18, 0, '#3a2226', false); w.parkedCar(-3.3, 8, 0, '#2a3b4a'); w.parkedCar(3.4, -30, Math.PI, '#565b60'); w.parkedCar(-3.4, -50, 0, '#1f2a22');
      w.parkedCar(3.3, -9, 0, '#27313c', true); w.barrier(-2, -24); w.barrier(2.4, -45); w.barrier(-6, -52, false);
      w.dumpster(7, -38, true); w.dumpster(-6.5, -31); w.crate(6.8, -48); w.crate(7.6, -47, .8); w.crate(-12, -50); w.barrel(9, -55); w.barrel(-14, -33, '#33546a');
      w.debris(0, -20, 50, 8); w.debris(-10, -46, 60, 9); w.debris(5, 30, 30, 8);
      w.sign('VETER 14', '#ffc35c', -15.6, 3.6, -28, Math.PI / 2, 3, .7); w.sign('ОТЕЛЬ НЕВА', '#ff4d6a', 7.9, 6, 20, -Math.PI / 2, 6, 1.2);
      w.traffic(-1.9, 7, '#46505c', 62);
    } },
  { // 02 — street market
    name: 'Cold District market', ...NIGHT, sky: '#10192a', rain: .5, bounds: { x: 17, z: 45 }, music: 44,
    spawn: [0, 39, Math.PI], steps: [[-7, 12], [7.5, -8], [0, -40]],
    enemies: [[8, 2], [-9, -14], [6, -26], [-4, -34], [12, -20]], patrol: true,
    evidence: [[13, 14, 'Stall ledger', 'Protection payments marked with a falcon.'], [-13, -22, 'Camera still', 'A blind spot, timed to the minute.']],
    pickups: [[-13, 4, 'med'], [13, -32, 'ammo']],
    build(w) {
      w.ground('concrete', '#6a6560', .55, .1);
      const cols = ['#8a3a34', '#3b6470', '#a0793a', '#55507a'];
      for (let z = 26, i = 0; z > -34; z -= 9.5) for (const x of [-10, -3.5, 3.5, 10]) { if ((i++ % 7) === 3) continue; w.stall(x + (i % 3 - 1) * .5, z, cols[i % 4]); }
      for (const s of [-1, 1]) for (let z = -38, i = 0; z < 40; z += 13, i++) w.building(s * 20, z, 7, 12.4, 9 + (i % 3) * 3, s > 0 ? 'x-' : 'x+', { color: ['#a5928a', '#8b96a0'][i % 2], shop: ['МЯСО', 'RYNOK', 'CHAI', 'ФРУКТЫ'][(i + (s > 0 ? 2 : 0)) % 4] });
      for (const [x, z] of [[-14, 30], [14, 18], [-14, -8], [14, -36]]) w.streetlight(x, z, '#ffd2a0');
      for (const [x, z] of [[-6, 20], [7, 8], [-1, -12], [5, -38]]) { w.crate(x, z); w.crate(x + 1.1, z + .3, .8); }
      w.barrel(-12, 16); w.dumpster(12, -2, true); w.parkedCar(-13, -36, .3, '#4a4f56'); w.parkedCar(8, -41, 1.57, '#27313c', true);
      w.debris(0, 0, 90, 26); w.sign('РЫНОК СЕВЕРНЫЙ', '#ffc35c', 0, 5.5, -44.5, 0, 12, 1.6);
    } },
  { // 03 — tram depot
    name: 'Tram Depot No. 3', ...INDOOR, sky: '#0b1016', rain: 0, bounds: { x: 22, z: 42 }, music: 38,
    spawn: [-14, 36, Math.PI], steps: [[-8, 16], [14, -30], [17, -38]],
    enemies: [[0, 6], [9, -4], [-10, -16], [6, -22], [14, -34], [-4, -32]], patrol: true, boss: { i: 4, name: 'THE LOOKOUT', hp: 260 },
    evidence: [[-18, -34, 'Missing bag', 'Anya\'s school bag. Her mother\'s handwriting is inside.'], [18, 8, 'Alarm log', 'The alarm was disabled with a police code.']],
    pickups: [[-18, 0, 'ammo'], [18, -16, 'med'], [-3, -12, 'shotgun']],
    build(w) {
      w.ground('concrete', '#55534f');
      room(w, 0, 0, 43, 83, 6.5, [['n', 17, 3]], 'brick', '#8d7b70');
      const rail = mat('metal', '#8a9096', { metalness: .9, roughness: .3 }), body = mat('metal', '#7d3b34', { metalness: .3 }), win = mat(null, '#0c141c', { metalness: .7, roughness: .1 });
      for (const x of [-12, 0, 12]) for (const d of [-.75, .75]) w.box(.1, .08, 80, rail, x + d, .05, 0);
      for (const [x, z] of [[-12, -4], [0, -18], [12, 14], [12, -12]]) {
        w.box(2.5, 1.5, 11, body, x, 1.2, z); w.box(2.4, 1, 10.6, win, x, 2.45, z); w.box(2.55, .3, 11.1, body, x, 3.1, z);
        for (let t = -5; t <= 5; t += 2) w.box(2.55, 1, .14, body, x, 2.45, z + t);
        for (const t of [-4, 4]) w.cyl(.45, .45, 2.3, mat(null, '#15171a'), x, .45, z + t, 0, 1.57, 14);
        w.cover(x, z, 2.5, 11, 3.2);
      }
      for (const [x, z] of [[-6, 22], [6, 10], [-6, -10], [7, -26], [-15, -24]]) { w.crate(x, z, 1.2); w.crate(x + 1.3, z, 1); }
      w.barrel(17, 24); w.barrel(16, 25); w.barrel(-18, 12, '#6a6a2a'); w.shelf(-19, -32, .7, 6); w.desk(14, -32);
      room(w, 15, -32, 9, 10, 3.5, [['s', -1, 2.4], ['n', 2, 2]], 'plaster', '#8b8374');
      pillars(w, [-6, 6], [28, 4, -20], 6.5); ceilingLamps(w, [[-9, 24], [8, 20], [-6, -2], [8, -8], [-9, -28], [15, -32]], '#e8d2a0', 26);
      w.debris(0, 0, 120, 34);
    } },
  { // 04 — restaurant interior
    name: 'Restaurant Zarya', ...INDOOR, rain: 0, bounds: { x: 16, z: 30 }, music: 36,
    spawn: [0, 26, Math.PI], steps: [[-8, -12], [-8, -14], [11, -26]],
    enemies: [[7, 4], [-6, 2], [9, -16], [2, -22], [-10, -24]], alarm: 2,
    evidence: [[12, 12, 'Reservation book', 'A table booked under Alexei Volkov, two days after he died.']],
    pickups: [[-13, 6, 'med'], [13, -8, 'ammo']],
    build(w) {
      w.ground('wood', '#8a664a', .5);
      room(w, 0, 0, 31, 59, 4.4, [['n', 11, 2.6]], 'plaster', '#7c4a48');
      room(w, -8, -14, 12, 12, 4.4, [['s', 2, 2.4], ['e', 0, 2.4]], 'wood', '#7c5a44');
      floor(w, -8, -14, 12, 12, 'tile', '#8a7a70');
      for (const x of [-9, -2, 6]) for (const z of [18, 9, 1]) w.table(x, z);
      for (const z of [-4, -20]) { w.table(4, z); w.table(9, z - 3); }
      w.counter(11, 5, 1.2, 12, '#5a3a28'); w.shelf(14, 5, .6, 12, 'bottles');
      w.table(-9, -15); w.sofa(-11.5, -18, '#57202a'); w.shelf(-13.5, -12, .6, 6, 'bottles');
      for (const [x, z] of [[-13, 23], [13, 23], [-14, -27], [-1, -28]]) w.barrel(x, z, '#5a3a22');
      ceilingLamps(w, [[-8, 14], [6, 14], [-8, -14], [6, -8], [2, -24], [12, 5]], '#ffb877', 26);
      w.sign('ЗАРЯ', '#ff6a4a', 0, 3.5, 29.2, Math.PI, 4, 1.1);
    } },
  { // 05 — police archive
    name: 'Central Police Archive', ...INDOOR, hemi: ['#b7c6d8', '#2a2e34', 1.3], rain: 0, bounds: { x: 18, z: 36 }, music: 40,
    spawn: [0, 32, Math.PI], steps: [[0, 20], [13, -30], [-14, -33]],
    enemies: [[-9, 6], [9, -2], [-3, -14], [10, -20], [-12, -26], [3, -30]], patrol: true, police: 'corrupt',
    evidence: [[-15, 16, 'Visitor log', 'Someone signed for the Volkov file the night Anya died.'], [15, -12, 'Contractor invoice', 'Case number matched to Northline Evidence Services.']],
    pickups: [[15, 14, 'ammo'], [-15, -10, 'med']],
    build(w) {
      w.ground('tile', '#777d84', .4);
      room(w, 0, 0, 35, 71, 4.6, [['n', -14, 2.6]], 'plaster', '#8f969c');
      w.counter(0, 22, 8, 1, '#4a5662'); w.desk(-9, 26); w.desk(9, 26);
      for (let z = 10, r = 0; z > -24; z -= 7, r++) for (const x of [-10, -2.5, 5, 12]) if (!((r + Math.round(x)) % 5 === 0)) w.shelf(x, z, 5, .75);
      room(w, 12, -29, 11, 11, 4.6, [['s', -2, 2.4], ['w', 1, 2]], 'plaster', '#7d8790'); w.desk(13, -32); w.shelf(16.5, -28, .7, 6);
      w.counter(-6, -27, 4, 1); w.crate(2, -26); w.crate(-14, 4);
      ceilingLamps(w, [[-6, 24], [6, 24], [-6, 6], [8, 6], [-6, -10], [8, -10], [-10, -28], [12, -29]], '#d8ecff', 24);
      w.sign('АРХИВ · RECORDS', '#8fd0ff', 0, 3.6, 34.6, Math.PI, 8, 1);
    } },
  { // 06 — riverside annex
    name: 'Embankment records annex', ...NIGHT, sky: '#111a26', fog: .022, rain: .7, bounds: { x: 22, z: 42 }, music: 43,
    spawn: [-12, 37, Math.PI], steps: [[6, 14], [-10, -18], [4, -36]],
    enemies: [[-4, -2], [10, -10], [-14, -28], [0, -26], [12, -30]], patrol: true,
    evidence: [[-17, 20, 'Alexei\'s badge', 'Scratched initials under the leather: A.V.'], [14, -22, 'Autopsy note', 'Alexei Volkov died before the investigation was closed.']],
    pickups: [[16, 18, 'med'], [-18, -12, 'ammo']],
    build(w) {
      w.ground('concrete', '#62666a', .5, .12);
      w.box(30, .02, 90, mat(null, '#0c2230', { roughness: .06, metalness: .85 }), 37, .03, 0);
      for (let z = -40; z <= 40; z += 4) { w.box(.12, 1.1, .12, mat('metal', '#3a434c'), 21.4, .55, z); w.box(.1, .1, 4, mat('metal', '#3a434c'), 21.4, 1.1, z); }
      w.building(-26, 20, 7, 24, 14, 'x+', { tex: 'plaster', color: '#9a9388' }); w.building(-26, -16, 7, 30, 11, 'x+', { color: '#a08d84' });
      room(w, -10, -16, 12, 12, 3.8, [['e', 1, 2.4], ['n', -2, 2]], 'brick', '#9d8b80'); floor(w, -10, -16, 12, 12, 'wood', '#8a6d52'); w.desk(-10, -20); w.shelf(-15, -16, .7, 7); w.lamp(-10, 3.2, -16, '#ffd2a0', 26, 11);
      for (let z = 30; z > -36; z -= 11) { w.tree(15, z); w.streetlight(18, z - 4, '#bcd8ff'); w.box(1.9, .1, .55, mat('wood', '#6d5038'), 11, .5, z - 3); w.cover(11, z - 3, 1.9, .6, .6); }
      for (const [x, z] of [[0, 24], [-8, 8], [6, 0], [0, -14], [8, -20], [-4, -32]]) w.barrier(x, z);
      w.parkedCar(2, 14, .5, '#1d2430'); w.parkedCar(-14, 2, 1.57, '#53343a'); w.dumpster(-18, -30); w.crate(10, -34); w.debris(0, -10, 60, 30);
    } },
  { // 07 — flashback: club negotiation
    name: 'Club Aurora · five years earlier', ...INDOOR, sky: '#160c14', hemi: ['#f0c8b0', '#3a2430', 1.35], rain: 0, bounds: { x: 18, z: 34 }, music: 47, flashback: true,
    spawn: [0, 30, Math.PI], steps: [[-3, -6], [0, -22], [13, -31]],
    enemies: [[-10, -10], [10, -8], [-6, -18], [8, -22], [0, -27], [-12, -26]], alarm: 1, escort: [0, -20],
    evidence: [[-15, 10, 'Club matchbook', 'Sergei\'s handwriting: "Last job, brother."']],
    pickups: [[15, 6, 'med'], [-15, -16, 'smg']],
    build(w) {
      w.ground('tile', '#5a4252', .25, .25);
      room(w, 0, 0, 35, 67, 5, [['n', 13, 2.6]], 'plaster', '#4a2a44');
      w.box(14, .14, 9, mat(null, '#2a1430', { emissive: '#3c1050', emissiveIntensity: .8 }), 0, .08, 8);
      const tubes = ['#ff2e7a', '#28c8ff', '#b050ff', '#ffb020'];
      for (let i = 0; i < 12; i++) w.box(.14, 3.4, .14, mat(null, '#111', { emissive: tubes[i % 4], emissiveIntensity: 3 }), i % 2 ? 17 : -17, 2.2, 26 - i * 4.8);
      w.counter(-12, 8, 1.3, 14, '#3a1c28'); w.shelf(-16, 8, .6, 14, 'bottles');
      for (const x of [9, 14]) for (const z of [20, 10, -2]) w.table(x, z);
      for (const x of [-9, 0, 9]) { w.sofa(x, -14, '#6a1f34'); w.table(x, -11.5, false); }
      w.sofa(-4, -4, '#203a5a'); w.table(-3, -7.5); pillars(w, [-7, 7], [18, 0, -20], 5);
      w.counter(4, -25, 3.4, 1, '#3a1c28'); w.crate(-12, -30);
      for (const [x, z, c] of [[0, 9, '#ff4090'], [-10, 20, '#40b8ff'], [9, -12, '#a060ff'], [-9, -22, '#ff7040'], [8, -28, '#40b8ff'], [0, 24, '#ffb060']]) w.lamp(x, 3.6, z, c, 34, 15);
      w.sign('AURORA', '#ff3d8b', 0, 3.9, -33.2, 0, 8, 1.8);
    } },
  { // 08 — burning district, gang war
    name: 'Warehouse district · the gang war', ...NIGHT, sky: '#231318', hemi: ['#c89080', '#241a18', 1.05], rain: .3, bounds: { x: 18, z: 60 }, car: [-2, 48, Math.PI], music: 49, flashback: true,
    spawn: [2, 52, Math.PI], steps: [[0, -18], [-9, -36], [0, -56]],
    enemies: [[-8, 14], [9, 6], [-10, -10], [8, -24], [-4, -42], [10, -44], [-10, -52]], boss: { i: 3, name: 'RIVAL CREW CHIEF', hp: 280 },
    evidence: [[12, -12, 'Planted shell box', 'Ammunition left to frame a rival crew.'], [-12, 30, 'Police scanner', 'Patrols were ordered away before the first shot.']],
    pickups: [[12, 20, 'ammo'], [-12, -22, 'med'], [8, -48, 'med'], [-6, 2, 'shotgun']],
    build(w) {
      street(w, { groundColor: '#4a423e', colors: ['#8a6a60', '#6d6862', '#7a5a4a', '#5f6660'], lamp: '#ff9a60', gaps: [[-1, -44, -28]] });
      floor(w, -11, -36, 11, 14, 'concrete', '#6a625c');
      const fire = (x, z) => {
        w.barrel(x, z, '#3a302a');
        for (let i = 0; i < 3; i++) w.box(.14, .5 + i * .16, .14, mat(null, '#200', { emissive: ['#ff5a14', '#ffa21e', '#ff3608'][i], emissiveIntensity: 3.5 }), x + (i - 1) * .17, 1.3, z, i);
        w.lamp(x, 1.8, z, '#ff7a30', 45, 14);
      };
      fire(6, 26); fire(-7, -2); fire(7, -32); fire(-13, -40);
      w.parkedCar(-2, 22, 1.1, '#2a2220'); w.parkedCar(3, 4, 2.4, '#4a2a22'); w.parkedCar(-4, -28, .7, '#1b1b1d'); w.parkedCar(5, -52, 1.57, '#3a3f46');
      for (const [x, z] of [[1, 14], [-4, -12], [4, -20], [-2, -46], [6, -40]]) w.barrier(x, z);
      w.crate(8, 16); w.crate(-9, -18); w.dumpster(10, -4, true); w.debris(0, 0, 220, 14); w.debris(0, -40, 90, 14);
      w.sign('СКЛАД 9', '#ff8a4a', -17.8, 4, -20, Math.PI / 2, 4, 1);
    } },
  { // 09 — communications archive / parking deck
    name: 'Telecom exchange and car park', ...INDOOR, hemi: ['#a8c0c8', '#20262a', 1.15], rain: 0, bounds: { x: 22, z: 42 }, music: 39,
    spawn: [-16, 37, Math.PI], steps: [[-12, 2], [12, -30], [-18, -38]],
    enemies: [[0, 20], [10, 8], [-8, -12], [4, -18], [14, -28], [-14, -30], [16, 24]], patrol: true,
    evidence: [[18, 32, 'SIM receipt', 'The number was registered to Elena\'s sister.'], [-19, -14, 'Server tag', 'Anya\'s call was mirrored to a Mexican relay.']],
    pickups: [[19, -4, 'ammo'], [-19, 16, 'med'], [0, -36, 'smg']],
    build(w) {
      w.ground('concrete', '#5c5f62', .55, .1);
      room(w, 0, 0, 43, 83, 4.2, [['n', -18, 3]], 'concrete', '#85888c');
      pillars(w, [-14, -5, 5, 14], [28, 14, 0, -14], 4.2);
      const line = mat(null, '#c8b458');
      for (let x = -18; x <= 18; x += 3.2) for (const z of [32, 20]) w.box(.1, .01, 5, line, x, .04, z);
      for (const [x, z, c] of [[-10, 32, '#343c46'], [-3, 32, '#6a2e30'], [10, 32, '#8a9096'], [-16, 20, '#22352c'], [3, 20, '#283a5a'], [16, 8, '#3a3a3e'], [-3, 7, '#7a6a4a']]) w.parkedCar(x, z, 0, c);
      room(w, 8, -28, 20, 16, 4.2, [['s', -6, 2.6], ['w', 0, 2.4]], 'plaster', '#6e7a82');
      for (const x of [2, 6, 10, 14]) { w.shelf(x, -25, .8, 5, 'files'); w.box(.05, 1.6, .05, mat(null, '#000', { emissive: '#30ff90', emissiveIntensity: 3 }), x + .45, 1.2, -24); }
      w.desk(12, -33); w.desk(3, -33); w.crate(-12, -24); w.crate(-10.8, -24); w.barrier(-6, -6); w.barrier(8, -6);
      ceilingLamps(w, [[-10, 30], [10, 30], [-10, 6], [10, 6], [-12, -16], [8, -28], [-14, -34]], '#cfe8e0', 26);
      w.sign('P · LEVEL −1', '#ffd45c', 0, 3.2, 41.2, Math.PI, 6, .9);
    } },
  { // 10 — old records hall among freight containers
    name: 'Freight yard records archive', ...NIGHT, sky: '#0d151f', rain: .8, bounds: { x: 25, z: 48 }, car: [-19, 40, Math.PI], music: 42,
    spawn: [-16, 42, Math.PI], steps: [[6, -16], [6, -22], [-18, 40]],
    enemies: [[-6, 20], [10, 12], [-14, 0], [14, -4], [-4, -8], [12, -34], [-14, -30], [2, -38]], patrol: true,
    evidence: [[20, 26, 'Cartel manifest', 'Containers bound for Veracruz, signed "The Archivist".'], [-20, -40, 'Detective\'s licence', 'A private investigator\'s card, carefully preserved.']],
    pickups: [[20, -20, 'med'], [-20, 14, 'ammo'], [16, 36, 'shotgun']],
    build(w) {
      w.ground('asphalt', '#7a7e84', .45, .12);
      const cols = ['#7d3a30', '#2f5a6a', '#8a6a28', '#46603c', '#52547a'];
      const box = (x, z, along, i, stack = 1) => { const W = along ? 6 : 2.5, D = along ? 2.5 : 6; for (let k = 0; k < stack; k++) w.box(W, 2.55, D, mat('metal', cols[(i + k) % 5], { metalness: .35 }), x, 1.3 + k * 2.6, z); w.cover(x, z, W, D, 2.6 * stack); };
      [[-9, 30, 0, 2], [4, 30, 1, 1], [14, 24, 0, 2], [-18, 18, 1, 1], [0, 16, 0, 1], [8, 4, 1, 2], [-8, 6, 1, 1], [18, 8, 0, 1], [-18, -10, 0, 2], [20, -26, 0, 2], [-8, -20, 1, 1], [-6, -34, 0, 1], [8, -40, 1, 2]].forEach((c, i) => box(c[0], c[1], c[2], i, c[3]));
      room(w, 6, -20, 14, 12, 4, [['s', -3, 2.4], ['n', 3, 2.4]], 'brick', '#8f8078'); w.shelf(1, -22, .7, 6); w.shelf(11.5, -20, .7, 8); w.desk(6, -24); w.lamp(6, 3.4, -20, '#ffd9a0', 30, 11);
      for (const [x, z] of [[-22, 34], [22, 32], [-22, -4], [22, -12], [0, -30], [-12, 40]]) w.streetlight(x, z, '#c8dcff');
      for (const [x, z] of [[2, 8], [-12, -4], [14, -14], [-2, 36]]) { w.barrel(x, z, '#2f4a5a'); w.crate(x + 1.4, z); }
      w.debris(0, 0, 90, 30);
    } },
  { // 11 — police headquarters under siege
    name: 'Police headquarters', ...NIGHT, sky: '#111a2a', rain: .6, bounds: { x: 22, z: 48 }, car: [8, 40, Math.PI], music: 45,
    spawn: [0, 42, Math.PI], steps: [[0, 0], [-8, -30], [11, -40]],
    enemies: [[-10, 22], [12, 16], [-6, 8], [8, -12], [-14, -18], [14, -28], [0, -38], [-10, -42]], police: 'corrupt', escort: [-8, -28],
    evidence: [[-18, 26, 'Armoury record', 'The casing stamp matches Captain Belova\'s own unit.'], [18, -36, 'Sealed testimony', 'Irina Belova\'s signed statement.']],
    pickups: [[18, 8, 'ammo'], [-18, -6, 'med'], [16, -18, 'med']],
    build(w) {
      w.ground('concrete', '#6b7076', .5, .12);
      for (const x of [-27, 27]) for (const z of [-30, 0, 30]) w.building(x, z, 7, 28, 13, x > 0 ? 'x-' : 'x+', { tex: 'plaster', color: '#7f8a96' });
      room(w, 0, -22, 36, 46, 5, [['s', 0, 4], ['n', 11, 2.6]], 'plaster', '#8a949e'); floor(w, 0, -22, 36, 46, 'tile', '#6f7780');
      w.sign('ПОЛИЦИЯ · POLICE HQ', '#8fc4ff', 0, 4.1, 1.3, 0, 10, 1.2);
      w.counter(0, -4, 7, 1, '#394a5a'); for (const x of [-12, -6, 6, 12]) for (const z of [-10, -20]) w.desk(x, z);
      room(w, -9, -32, 12, 11, 5, [['e', 0, 2.4]], 'plaster', '#707c88'); w.desk(-10, -35); w.sofa(-10, -29, '#2a3a4a');
      for (const x of [2, 8, 14]) w.shelf(x, -32, 4, .75);
      pillars(w, [-9, 9], [-6, -16, -26], 5);
      ceilingLamps(w, [[-9, -8], [9, -8], [-9, -22], [9, -22], [-9, -34], [9, -38]], '#d8ecff', 24);
      w.parkedCar(-10, 30, 1.57, '#27313c', true); w.parkedCar(8, 18, .4, '#27313c', true); w.parkedCar(-3, 12, 1.2, '#1a1f26'); w.parkedCar(14, 34, 0, '#27313c', true);
      for (const [x, z] of [[-4, 30], [3, 26], [-12, 10], [10, 6]]) w.barrier(x, z);
      for (const [x, z] of [[-16, 36], [16, 24], [-16, 4]]) w.streetlight(x, z, '#bcd8ff');
    } },
  { // 12 — Mexican riverside compound
    name: 'Veracruz · riverside compound', sky: '#2a1a2a', fog: .009, hemi: ['#f0b890', '#3a2c28', 1.25], sun: ['#ffb070', 2], rain: 0, bounds: { x: 28, z: 62 }, music: 50,
    spawn: [0, 56, Math.PI], steps: [[0, 22], [0, -30], [0, -46]],
    enemies: [[-12, 26], [12, 24], [-8, 6], [10, 0], [-18, -10], [16, -14], [-6, -22], [8, -26], [0, -50]], boss: { i: 8, name: 'THE MASTERMIND', hp: 700 },
    evidence: [[-22, 10, 'Original recording', 'The crash, recorded by a shop camera. Nobody ever requested it.'], [22, -38, 'Payment ledger', 'Every payment, including the call that reached Anya.']],
    pickups: [[20, 30, 'med'], [-20, -26, 'med'], [22, -6, 'ammo'], [-22, 36, 'ammo'], [6, -36, 'ammo'], [-6, -36, 'med']],
    build(w) {
      w.ground('dirt', '#9a8670');
      floor(w, 0, -16, 48, 70, 'tile', '#b09a88');
      w.box(90, .03, 20, mat(null, '#12343e', { roughness: .05, metalness: .85 }), 0, .03, 74);
      room(w, 0, -16, 50, 70, 3.2, [['s', 0, 6]], 'plaster', '#c8a882');
      for (const x of [-4, 4]) w.block(1.2, 4.6, 1.2, mat('brick', '#b07a5a'), x, 19);
      w.sign('LA CASA DEL RECUERDO', '#ffd080', 0, 4.4, 19.7, 0, 7, .8);
      w.building(0, -60, 34, 8, 9, 'z+', { tex: 'plaster', color: '#d8b890' });
      w.box(8, .12, 8, mat(null, '#0e4a5a', { roughness: .04, metalness: .6 }), -14, .08, -30);
      for (const s of [-1, 1]) w.box(8.6, .3, .3, mat('concrete', '#d0c4b0'), -14, .15, -30 + s * 4.15);
      for (const [x, z] of [[-20, 30], [20, 34], [-22, 4], [22, 8], [-20, -40], [18, -30], [-10, 44], [12, 46], [-24, -20], [24, -46]]) w.tree(x, z, true);
      for (const [x, z] of [[-6, 34], [7, 14], [-10, -4], [6, -12], [14, -34], [-4, -40]]) w.barrier(x, z);
      for (const [x, z] of [[-14, 14], [15, 10], [18, -22], [-16, -18]]) { w.crate(x, z, 1.2); w.crate(x + 1.3, z, 1); }
      w.counter(10, -40, 6, 1, '#7a5030'); w.table(-4, -14); w.table(5, 6); w.sofa(12, -44, '#6a1f24');
      w.parkedCar(-14, 40, .4, '#101215'); w.parkedCar(14, -2, 0, '#e0dcd0'); pillars(w, [-12, 12], [-46, -52], 4.4);
      for (const [x, z] of [[-4, 19], [4, 19], [-12, -46], [12, -46], [-20, -4], [20, -24], [0, -12]]) w.lamp(x, 3.6, z, '#ffb060', 30, 14);
    } }
];
