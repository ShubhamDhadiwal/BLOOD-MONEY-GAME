// Level construction: procedural PBR textures, props, colliders, navigation and vehicles.
import * as THREE from 'three';
import { mergeGeometries } from '../vendor/BufferGeometryUtils.js';

const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function canvasTex(size, draw, repeat = 1) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  draw(c.getContext('2d'), size, rnd(size + 11));
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
function speckle(x, s, r, n, a) { for (let i = 0; i < n; i++) { x.fillStyle = `rgba(${r() > .5 ? '255,255,255' : '0,0,0'},${r() * a})`; x.fillRect(r() * s, r() * s, 1 + r() * 2, 1 + r() * 2); } }
function cracks(x, s, r, n) {
  x.strokeStyle = 'rgba(0,0,0,.5)'; x.lineWidth = 1;
  for (let i = 0; i < n; i++) { let px = r() * s, py = r() * s; x.beginPath(); x.moveTo(px, py); for (let j = 0; j < 9; j++) { px += (r() - .5) * 40; py += (r() - .5) * 40; x.lineTo(px, py); } x.stroke(); }
}
const DRAW = {
  asphalt: (x, s, r) => { x.fillStyle = '#3a3d40'; x.fillRect(0, 0, s, s); speckle(x, s, r, 9000, .16); cracks(x, s, r, 9); },
  concrete: (x, s, r) => { x.fillStyle = '#77787a'; x.fillRect(0, 0, s, s); speckle(x, s, r, 6000, .12); cracks(x, s, r, 3); x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 2; x.strokeRect(0, 0, s / 2, s / 2); x.strokeRect(s / 2, s / 2, s / 2, s / 2); },
  brick: (x, s, r) => { x.fillStyle = '#57504b'; x.fillRect(0, 0, s, s); for (let y = 0; y < s; y += 16) for (let i = -32; i < s; i += 32) { const v = 70 + r() * 45; x.fillStyle = `rgb(${v + 30},${v - 8},${v - 20})`; x.fillRect(i + (y / 16 % 2) * 16 + 1, y + 1, 30, 14); } speckle(x, s, r, 4000, .15); },
  plaster: (x, s, r) => { x.fillStyle = '#9a958c'; x.fillRect(0, 0, s, s); speckle(x, s, r, 7000, .09); for (let i = 0; i < 14; i++) { const g = x.createLinearGradient(0, 0, 0, s); g.addColorStop(0, 'rgba(30,25,20,.25)'); g.addColorStop(1, 'rgba(30,25,20,0)'); x.fillStyle = g; x.fillRect(r() * s, 0, 2 + r() * 8, r() * s); } },
  wood: (x, s, r) => { x.fillStyle = '#5a3d29'; x.fillRect(0, 0, s, s); for (let i = 0; i < s; i += 32) { x.fillStyle = `rgba(0,0,0,${r() * .25})`; x.fillRect(i, 0, 31, s); x.fillStyle = '#1d130c'; x.fillRect(i + 31, 0, 1, s); } speckle(x, s, r, 3000, .1); },
  tile: (x, s, r) => { for (let y = 0; y < s; y += 32) for (let i = 0; i < s; i += 32) { const v = (i + y) / 32 % 2 ? 150 : 70; x.fillStyle = `rgb(${v},${v},${v + 5})`; x.fillRect(i, y, 31, 31); } speckle(x, s, r, 3000, .12); },
  metal: (x, s, r) => { x.fillStyle = '#65707a'; x.fillRect(0, 0, s, s); for (let i = 0; i < s; i += 16) { x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(i, 0, 5, s); x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(i + 6, 0, 2, s); } speckle(x, s, r, 2500, .14); },
  dirt: (x, s, r) => { x.fillStyle = '#7a6045'; x.fillRect(0, 0, s, s); speckle(x, s, r, 12000, .2); }
};
const texCache = {}, matCache = new Map();
export function mat(tex, color = '#ffffff', opt = {}) {
  const key = tex + color + JSON.stringify(opt);
  if (matCache.has(key)) return matCache.get(key);
  const map = tex ? (texCache[tex] ||= canvasTex(256, DRAW[tex])) : null;
  const m = new THREE.MeshStandardMaterial({ color, map, bumpMap: map, bumpScale: map ? 1.2 : 0, roughness: .85, metalness: 0, ...opt });
  matCache.set(key, m); return m;
}
const glow = (color, i = 2) => mat(null, '#111111', { emissive: color, emissiveIntensity: i });

function textSign(text, color, w, h) {
  const c = document.createElement('canvas'); c.width = 512; c.height = Math.max(64, Math.round(512 * h / w));
  const x = c.getContext('2d');
  x.fillStyle = '#0a0c10'; x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = color; x.shadowColor = color; x.shadowBlur = 18; x.textAlign = 'center'; x.textBaseline = 'middle';
  let size = c.height * .66; x.font = `700 ${size}px Arial Narrow, Arial`;
  while (x.measureText(text).width > 480) x.font = `700 ${size -= 2}px Arial Narrow, Arial`;
  x.fillText(text, 256, c.height / 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t }));
}

export class World {
  constructor(scene, quality) {
    this.scene = scene; this.q = quality;
    this.root = new THREE.Group(); scene.add(this.root);
    this.colliders = []; this.batches = new Map(); this.coverPoints = []; this.lights = []; this.cars = []; this.animated = [];
    this.bounds = { x: 30, z: 40 }; this.r = rnd(7);
  }
  // Static geometry is batched by material to keep draw calls low on phones.
  geo(g, material, x, y, z, ry = 0, rx = 0, rz = 0) {
    g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)));
    let list = this.batches.get(material); if (!list) this.batches.set(material, list = []);
    list.push(g);
  }
  box(w, h, d, material, x, y, z, ry = 0, rz = 0) {
    const g = new THREE.BoxGeometry(w, h, d);
    const uv = g.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * dims[f][0] / 2.5, uv.getY(k) * dims[f][1] / 2.5); }
    this.geo(g, material, x, y, z, ry, 0, rz);
  }
  cyl(r1, r2, h, material, x, y, z, rx = 0, rz = 0, seg = 10) { this.geo(new THREE.CylinderGeometry(r1, r2, h, seg), material, x, y, z, 0, rx, rz); }
  solid(x, z, w, d, h, y0 = 0) { this.colliders.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, h, y0 }); }
  block(w, h, d, material, x, z) { this.box(w, h, d, material, x, h / 2, z); this.solid(x, z, w, d, h); }

  wall(x0, z0, x1, z1, h, material) {
    const w = Math.max(.35, Math.abs(x1 - x0)), d = Math.max(.35, Math.abs(z1 - z0));
    this.block(w, h, d, material, (x0 + x1) / 2, (z0 + z1) / 2);
  }
  ground(tex, color, rough = .9, metal = 0) {
    const { x, z } = this.bounds;
    const g = new THREE.PlaneGeometry(x * 2 + 80, z * 2 + 80);
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (x * 2 + 80) / 5, uv.getY(i) * (z * 2 + 80) / 5);
    const m = new THREE.Mesh(g, mat(tex, color, { roughness: rough, metalness: metal })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; this.root.add(m);
  }
  road(x, z, w, len, alongZ = true) {
    const W = alongZ ? w : len, D = alongZ ? len : w;
    this.box(W, .02, D, mat('asphalt', '#8d9298', { roughness: .45, metalness: .12 }), x, .012, z);
    const line = mat(null, '#b8ab78', { roughness: .6 });
    for (let t = -len / 2 + 2; t < len / 2 - 1; t += 5) this.box(alongZ ? .14 : 2.2, .006, alongZ ? 2.2 : .14, line, x + (alongZ ? 0 : t), .026, z + (alongZ ? t : 0));
  }
  sidewalk(x, z, w, d) { this.box(w, .09, d, mat('concrete', '#8a8d90'), x, .045, z); }

  // A facade building: ledges, windows with frames, door, drainpipe, optional shopfront and roof clutter.
  building(x, z, w, d, h, face, opt = {}) {
    const wallMat = mat(opt.tex || 'brick', opt.color || '#b9a9a0');
    this.block(w, h, d, wallMat, x, z);
    const trim = mat('concrete', '#6d7176'), frame = mat(null, '#20252b', { roughness: .5, metalness: .4 });
    const dark = mat(null, '#0b1018', { roughness: .15, metalness: .6 });
    const lit = [glow('#ffb45e', 1.1), glow('#8fc4e8', .8), glow('#e8d9a8', .7)];
    const fx = face === 'x+' ? 1 : face === 'x-' ? -1 : 0, fz = face === 'z+' ? 1 : face === 'z-' ? -1 : 0;
    const len = fx ? d : w, off = (fx ? w : d) / 2;
    const at = (t, y, out, ww, hh, dd, m) => this.box(fx ? dd : ww, hh, fx ? ww : dd, m, x + fx * (off + out) + (fx ? 0 : t), y, z + fz * (off + out) + (fx ? t : 0));
    for (let y = 3.3; y < h - 1.6; y += 2.9) {
      at(0, y - .25, .07, len + .1, .14, .14, trim);
      for (let t = -len / 2 + 1.4; t < len / 2 - 1; t += 2.3) {
        const on = this.r() > .72;
        at(t, y + .95, .01, 1.05, 1.45, .06, on ? lit[(this.r() * 3) | 0] : dark);
        at(t, y + .95, .05, .06, 1.45, .06, frame); at(t, y + .95, .05, 1.05, .06, .06, frame);
        at(t, y + .18, .1, 1.3, .1, .24, trim); at(t, y + 1.73, .06, 1.25, .14, .12, trim);
        if (this.r() > .86) at(t + .2, y + .1, .32, .7, .42, .4, mat('metal', '#aab2b8'));
      }
    }
    at(0, h + .15, .1, len + .35, .3, .3, trim);
    at(len / 2 - .2, h / 2, .1, .12, h, .12, frame);
    if (opt.shop) {
      at(0, 1.35, .02, len * .72, 2.1, .07, glow(opt.shopColor || '#6a4a26', .55));
      for (let t = -len * .36; t <= len * .36; t += len * .18) at(t, 1.35, .07, .09, 2.1, .08, frame);
      at(0, 2.75, .55, len * .8, .09, 1.05, mat(null, opt.awning || '#5b2029'));
      const s = textSign(opt.shop, opt.signColor || '#ff5c72', Math.min(len * .7, 6), .75);
      s.position.set(x + fx * (off + .12), 3.25, z + fz * (off + .12)); s.rotation.y = Math.atan2(fx, fz); this.root.add(s);
    } else {
      const t = (this.r() - .5) * (len - 3);
      at(t, 1.12, .03, 1.25, 2.25, .08, mat('wood', '#6d5a50')); at(t, 2.42, .2, 1.7, .12, .5, trim);
    }
  }
  sign(text, color, x, y, z, ry = 0, w = 5, h = 1) { const s = textSign(text, color, w, h); s.position.set(x, y, z); s.rotation.y = ry; this.root.add(s); }

  streetlight(x, z, color = '#ffc98a', real = true) {
    const m = mat('metal', '#59636c', { metalness: .6, roughness: .45 });
    const dx = x > 0 ? -1 : 1;
    this.cyl(.07, .11, 5.6, m, x, 2.8, z); this.box(1.3, .08, .08, m, x + dx * .6, 5.58, z);
    this.box(.55, .14, .28, m, x + dx * 1.2, 5.52, z); this.box(.42, .04, .2, glow(color, 4), x + dx * 1.2, 5.43, z);
    this.solid(x, z, .25, .25, 5.6);
    if (real) this.lamp(x + dx * 1.2, 5.2, z, color, 55, 17);
  }
  lamp(x, y, z, color, intensity = 30, dist = 14) { this.lights.push({ pos: new THREE.Vector3(x, y, z), color: new THREE.Color(color), intensity, dist }); }
  cover(x, z, w, d, h) {
    for (const [px, pz] of [[x, z - d / 2 - .55], [x, z + d / 2 + .55], [x - w / 2 - .55, z], [x + w / 2 + .55, z]]) this.coverPoints.push({ x: px, z: pz });
    this.solid(x, z, w, d, h);
  }
  barrier(x, z, alongX = true) {
    const m = mat('concrete', '#b4b1aa'), W = alongX ? 2.2 : .6, D = alongX ? .6 : 2.2;
    this.box(W, .32, D, m, x, .16, z); this.box(alongX ? 2.2 : .34, .78, alongX ? .34 : 2.2, m, x, .7, z);
    this.box(alongX ? .4 : .36, .2, alongX ? .36 : .4, mat(null, '#b5622a'), x, .85, z);
    this.cover(x, z, W, D, 1.1);
  }
  crate(x, z, s = 1.1) {
    const m = mat('wood', '#c49a6c'), e = mat('wood', '#6b4c32');
    this.box(s, s, s, m, x, s / 2, z);
    for (const y of [.06, s - .06]) this.box(s + .04, .1, s + .04, e, x, y, z);
    this.cover(x, z, s, s, s);
  }
  barrel(x, z, color = '#8a3b2a') {
    const m = mat('metal', color, { metalness: .4, roughness: .55 });
    this.cyl(.38, .38, 1.1, m, x, .55, z, 0, 0, 14);
    for (const y of [.2, .9]) this.cyl(.41, .41, .06, m, x, y, z, 0, 0, 14);
    this.cover(x, z, .76, .76, 1.1);
  }
  dumpster(x, z, alongZ = false) {
    const m = mat('metal', '#3f6150', { metalness: .35 }), W = alongZ ? 1.1 : 2, D = alongZ ? 2 : 1.1;
    this.box(W, 1.05, D, m, x, .65, z); this.box(W + .08, .1, D + .08, mat(null, '#171b1d'), x, 1.22, z);
    this.cover(x, z, W, D, 1.27);
  }
  debris(x, z, n = 40, spread = 6) {
    const mats = [mat('concrete', '#77736c'), mat(null, '#b9b4a4'), mat(null, '#4a3a2c'), mat('metal', '#777777')];
    for (let i = 0; i < n; i++) this.box(.05 + this.r() * .22, .02 + this.r() * .06, .05 + this.r() * .3, mats[(this.r() * 4) | 0], x + (this.r() - .5) * spread, .04, z + (this.r() - .5) * spread, this.r() * 3);
  }
  table(x, z, chairs = true) {
    const w = mat('wood', '#8a6345'), m = mat(null, '#1b1d20', { metalness: .6, roughness: .4 });
    this.box(1.3, .08, 1.3, w, x, .78, z); this.cyl(.07, .07, .76, m, x, .38, z); this.cyl(.4, .4, .04, m, x, .02, z);
    this.cyl(.035, .035, .28, mat(null, '#31543d', { roughness: .15 }), x + .2, .96, z - .15); this.cyl(.11, .1, .02, mat(null, '#d8d4cb'), x - .2, .83, z + .2);
    this.cover(x, z, 1.3, 1.3, .82);
    if (chairs) for (const s of [-1, 1]) { this.box(.46, .06, .46, w, x + s, .46, z); this.box(.06, .55, .46, w, x + s * 1.22, .76, z); for (const a of [-.18, .18]) for (const b of [-.18, .18]) this.box(.05, .45, .05, m, x + s + a, .22, z + b); }
  }
  counter(x, z, w, d, color = '#8a6345') {
    this.box(w, 1.05, d, mat('wood', color), x, .525, z); this.box(w + .15, .08, d + .15, mat(null, '#20242a', { roughness: .2, metalness: .5 }), x, 1.09, z);
    this.cover(x, z, w, d, 1.13);
  }
  shelf(x, z, w, d, kind = 'files') {
    const m = mat('metal', '#59626b', { metalness: .5 }), alongX = w > d, len = alongX ? w : d;
    for (const t of [-len / 2, len / 2]) this.box(alongX ? .08 : d, 2.3, alongX ? d : .08, m, x + (alongX ? t : 0), 1.15, z + (alongX ? 0 : t));
    const cols = kind === 'bottles' ? ['#3b6b4a', '#7a4a24', '#9aa9b5'] : ['#a58b62', '#6f7f8f', '#8a5a4a', '#c2b49a'];
    for (const y of [.15, .72, 1.29, 1.86]) {
      this.box(w, .05, d, m, x, y, z);
      for (let t = -len / 2 + .2; t < len / 2 - .15; t += .27) {
        if (this.r() < .2) continue;
        const h = .26 + this.r() * .18;
        this.box(alongX ? .22 : d * .8, h, alongX ? d * .8 : .22, mat(null, cols[(this.r() * cols.length) | 0]), x + (alongX ? t : 0), y + h / 2, z + (alongX ? 0 : t));
      }
    }
    this.solid(x, z, w, d, 2.3);
  }
  desk(x, z) {
    this.counter(x, z, 2, .9, '#6f5138');
    this.box(.6, .4, .05, mat(null, '#111418'), x, 1.38, z - .1); this.box(.54, .34, .02, glow('#5fa8d8', 1), x, 1.38, z - .07);
    this.box(.45, .03, .16, mat(null, '#2a2e33'), x, 1.15, z + .2); this.box(.3, .05, .4, mat(null, '#d6d0bd'), x + .7, 1.16, z);
  }
  sofa(x, z, color = '#4a2730') {
    const m = mat('plaster', color);
    this.box(2.4, .45, 1, m, x, .25, z); this.box(2.4, .7, .3, m, x, .75, z - .38);
    for (const s of [-1.1, 1.1]) this.box(.25, .7, 1, m, x + s, .4, z);
    this.cover(x, z, 2.4, 1, 1);
  }
  stall(x, z, color) {
    const post = mat('metal', '#777f88');
    for (const a of [-1.2, 1.2]) for (const b of [-.8, .8]) this.cyl(.04, .04, 2.3, post, x + a, 1.15, z + b);
    this.box(2.9, .07, 2.1, mat('plaster', color), x, 2.36, z, 0, .05);
    this.counter(x, z, 2.3, .9, '#9a7653');
    for (let i = 0; i < 16; i++) this.geo(new THREE.SphereGeometry(.09, 8, 6), mat(null, ['#b23c2c', '#d29a2e', '#668a35'][i % 3]), x - .9 + (i % 8) * .26, 1.22, z - .18 + (i > 7 ? .3 : 0));
    this.lamp(x, 2.05, z, '#ffb86a', 8, 6);
  }
  tree(x, z, palm = false) {
    this.cyl(.12, .2, palm ? 4.6 : 2.4, mat('wood', '#7a5a40'), x, palm ? 2.3 : 1.2, z);
    const leaf = mat(null, palm ? '#315f35' : '#263b27', { roughness: 1 });
    if (palm) for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; this.box(2.2, .04, .45, leaf, x + Math.cos(a) * 1.05, 4.45, z - Math.sin(a) * 1.05, a, -.28); }
    else for (let i = 0; i < 4; i++) this.geo(new THREE.IcosahedronGeometry(.8 + this.r() * .5, 1), leaf, x + (this.r() - .5), 2.6 + this.r(), z + (this.r() - .5));
    this.solid(x, z, .4, .4, 3);
  }
  crimeScene(x, z) {
    const tape = mat(null, '#d8b62c', { emissive: '#3a2d00' });
    for (const [a, b, w, d] of [[0, -2, 4, .03], [0, 2, 4, .03], [-2, 0, .03, 4], [2, 0, .03, 4]]) this.box(w, .09, d, tape, x + a, .9, z + b);
    for (const a of [-2, 2]) for (const b of [-2, 2]) this.cyl(.03, .03, 1, mat('metal', '#999999'), x + a, .5, z + b);
    this.cyl(.55, .55, .004, mat(null, '#2a0808', { roughness: .2 }), x + .3, .02, z - .2);
    for (let i = 0; i < 4; i++) { this.box(.16, .2, .05, glow('#b89a10', .5), x - 1 + i * .6, .1, z + .8); this.cyl(.015, .015, .05, mat(null, '#c9a54a', { metalness: .9, roughness: .3 }), x - .85 + i * .6, .02, z + .65, 0, 1.57); }
  }

  parkedCar(x, z, ry = 0, color = '#27313c', police = false) {
    const car = makeCar(color, police); car.position.set(x, 0, z); car.rotation.y = ry; this.root.add(car);
    const s = Math.abs(Math.sin(ry)), c = Math.abs(Math.cos(ry));
    this.cover(x, z, 1.95 * c + 4.4 * s, 4.4 * c + 1.95 * s, 1.35);
    if (police) this.animated.push(t => { const on = (t * 3 | 0) % 2; car.userData.red.visible = !on; car.userData.blue.visible = !!on; });
    return car;
  }
  // Cosmetic traffic that loops along a lane and stops for the player.
  traffic(x, speed, color, z) {
    const car = makeCar(color); car.position.set(x, 0, z); car.rotation.y = speed > 0 ? 0 : Math.PI; this.root.add(car);
    this.cars.push({ mesh: car, speed });
  }

  finish() {
    for (const [material, list] of this.batches) {
      const norm = list.map(g => g.index ? g.toNonIndexed() : g);
      const merged = mergeGeometries(norm, false);
      const m = new THREE.Mesh(merged, material);
      m.castShadow = !material.emissive || material.emissive.getHex() === 0; m.receiveShadow = true;
      this.root.add(m); list.forEach(g => g.dispose());
    }
    this.batches.clear();
    this.buildNav();
  }

  // ---- collision, sight lines, navigation
  collide(p, radius) {
    let hit = false;
    for (const c of this.colliders) {
      if (c.y0 > 1.7) continue;
      const nx = Math.max(c.x0, Math.min(p.x, c.x1)), nz = Math.max(c.z0, Math.min(p.z, c.z1));
      let dx = p.x - nx, dz = p.z - nz; const d2 = dx * dx + dz * dz;
      if (d2 >= radius * radius) continue;
      hit = true;
      if (d2 > 1e-8) { const d = Math.sqrt(d2); p.x = nx + dx / d * radius; p.z = nz + dz / d * radius; }
      else {
        const o = [p.x - c.x0 + radius, c.x1 - p.x + radius, p.z - c.z0 + radius, c.z1 - p.z + radius];
        const i = o.indexOf(Math.min(...o));
        if (i === 0) p.x = c.x0 - radius; else if (i === 1) p.x = c.x1 + radius; else if (i === 2) p.z = c.z0 - radius; else p.z = c.z1 + radius;
      }
    }
    const bx = this.bounds.x - radius, bz = this.bounds.z - radius;
    if (Math.abs(p.x) > bx) { p.x = Math.sign(p.x) * bx; hit = true; }
    if (Math.abs(p.z) > bz) { p.z = Math.sign(p.z) * bz; hit = true; }
    return hit;
  }
  // Distance along a normalised ray to the first solid or the floor; returns max if clear.
  raycast(o, d, max = 100) {
    let best = max;
    if (d.y < -1e-4) best = Math.min(best, -o.y / d.y);
    for (const c of this.colliders) {
      let t0 = 0, t1 = best;
      const axes = [[o.x, d.x, c.x0, c.x1], [o.y, d.y, c.y0, c.h], [o.z, d.z, c.z0, c.z1]];
      let ok = true;
      for (const [p, v, lo, hi] of axes) {
        if (Math.abs(v) < 1e-8) { if (p < lo || p > hi) { ok = false; break; } continue; }
        let a = (lo - p) / v, b = (hi - p) / v; if (a > b) [a, b] = [b, a];
        t0 = Math.max(t0, a); t1 = Math.min(t1, b);
        if (t0 > t1) { ok = false; break; }
      }
      if (ok && t0 < best) best = t0;
    }
    return best;
  }
  sees(a, b) {
    const d = new THREE.Vector3().subVectors(b, a), len = d.length();
    return this.raycast(a, d.divideScalar(len || 1), len) >= len - .05;
  }
  buildNav() {
    const c = this.cell = .8;
    this.nx = Math.ceil(this.bounds.x * 2 / c); this.nz = Math.ceil(this.bounds.z * 2 / c);
    this.grid = new Uint8Array(this.nx * this.nz);
    for (const s of this.colliders) {
      if (s.y0 > 1.7) continue;
      const a = this.toCell(s.x0 - .3, s.z0 - .3), b = this.toCell(s.x1 + .3, s.z1 + .3);
      for (let j = a[1]; j <= b[1]; j++) for (let i = a[0]; i <= b[0]; i++) {
        const [x, z] = this.toWorld(i, j);
        if (x > s.x0 - .3 && x < s.x1 + .3 && z > s.z0 - .3 && z < s.z1 + .3) this.grid[j * this.nx + i] = 1;
      }
    }
    this.coverPoints = this.coverPoints.filter(p => this.free(p.x, p.z));
  }
  toCell(x, z) { return [Math.max(0, Math.min(this.nx - 1, Math.floor((x + this.bounds.x) / this.cell))), Math.max(0, Math.min(this.nz - 1, Math.floor((z + this.bounds.z) / this.cell)))]; }
  toWorld(i, j) { return [(i + .5) * this.cell - this.bounds.x, (j + .5) * this.cell - this.bounds.z]; }
  free(x, z) { const [i, j] = this.toCell(x, z); return Math.abs(x) < this.bounds.x - .4 && Math.abs(z) < this.bounds.z - .4 && !this.grid[j * this.nx + i]; }
  nearestFree(x, z) {
    if (this.free(x, z)) return { x, z };
    for (let r = .8; r < 8; r += .8) for (let a = 0; a < 6.28; a += .5) { const px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; if (this.free(px, pz)) return { x: px, z: pz }; }
    return { x, z };
  }
  // Breadth-first path over the grid; good enough for levels of this size.
  path(from, to) {
    const n = this.nx, s = this.toCell(from.x, from.z), g = this.toCell(to.x, to.z);
    const start = s[1] * n + s[0], goal = g[1] * n + g[0];
    const prev = new Int32Array(n * this.nz).fill(-1); prev[start] = start;
    const queue = [start];
    for (let h = 0; h < queue.length; h++) {
      const cur = queue[h]; if (cur === goal) break;
      const i = cur % n, j = (cur / n) | 0;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
        const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= n || b >= this.nz) continue;
        const k = b * n + a; if (prev[k] !== -1 || this.grid[k]) continue;
        if (di && dj && (this.grid[j * n + a] || this.grid[b * n + i])) continue;
        prev[k] = cur; queue.push(k);
      }
    }
    if (prev[goal] === -1) return [];
    const out = [];
    for (let k = goal; k !== start; k = prev[k]) { const [x, z] = this.toWorld(k % n, (k / n) | 0); out.push({ x, z }); }
    return out.reverse();
  }

  update(dt, t, playerPos) {
    for (const c of this.cars) {
      const p = c.mesh.position, ahead = (playerPos.z - p.z) * Math.sign(c.speed);
      if (!(ahead > 0 && ahead < 7 && Math.abs(playerPos.x - p.x) < 2)) p.z += c.speed * dt;
      if (Math.abs(p.z) > this.bounds.z + 20) p.z = -Math.sign(c.speed) * (this.bounds.z + 20);
      for (const w of c.mesh.userData.wheels) w.rotation.x += c.speed * dt / .36;
    }
    for (const f of this.animated) f(t);
  }
  dispose() {
    this.scene.remove(this.root);
    this.root.traverse(o => o.geometry?.dispose());
  }
}

// Extruded side profile gives a readable sedan silhouette with separate glass, wheels and lamps.
export function makeCar(color = '#27313c', police = false) {
  const car = new THREE.Group();
  const paint = new THREE.MeshStandardMaterial({ color, metalness: .7, roughness: .28 });
  const shape = pts => { const s = new THREE.Shape(); pts.forEach((p, i) => i ? s.lineTo(...p) : s.moveTo(...p)); return s; };
  const extrude = (pts, width, m, bevel = .08) => {
    const g = new THREE.ExtrudeGeometry(shape(pts), { depth: width - bevel * 2, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3 });
    g.translate(0, 0, -(width - bevel * 2) / 2); g.rotateY(-Math.PI / 2);
    const mesh = new THREE.Mesh(g, m); mesh.castShadow = true; car.add(mesh); return mesh;
  };
  extrude([[-2.15, .36], [-2.2, .82], [-1.55, .98], [-.9, 1.0], [1.05, .94], [2.12, .76], [2.2, .42], [1.95, .32], [-1.9, .32]], 1.9, paint, .13);
  extrude([[-1.35, .97], [-.75, 1.42], [.35, 1.45], [1.05, .95]], 1.72, new THREE.MeshStandardMaterial({ color: '#0e1a26', metalness: .9, roughness: .06 }), .07);
  extrude([[-.8, 1.4], [-.68, 1.48], [.3, 1.5], [.45, 1.42]], 1.66, paint, .04);
  const wheels = [];
  const tyre = new THREE.MeshStandardMaterial({ color: '#0b0d10', roughness: .95 }), rim = new THREE.MeshStandardMaterial({ color: '#aab3bb', metalness: .95, roughness: .25 });
  for (const x of [-.86, .86]) for (const z of [-1.35, 1.38]) {
    const w = new THREE.Group(); w.position.set(x, .36, z);
    const a = new THREE.Mesh(new THREE.CylinderGeometry(.36, .36, .26, 18), tyre); a.rotation.z = Math.PI / 2; w.add(a);
    const b = new THREE.Mesh(new THREE.CylinderGeometry(.21, .21, .275, 10), rim); b.rotation.z = Math.PI / 2; w.add(b);
    for (const r of [0, Math.PI / 2]) { const sp = new THREE.Mesh(new THREE.BoxGeometry(.285, .36, .05), tyre); sp.rotation.x = r; w.add(sp); }
    car.add(w); wheels.push(w);
  }
  const bar = (w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); car.add(b); return b; };
  for (const x of [-.62, .62]) { bar(.38, .12, .06, glow('#dceeff', 3), x, .68, 2.2); bar(.4, .11, .06, glow('#ff1522', 2), x, .74, -2.21); }
  bar(1.92, .14, .12, rim, 0, .4, 2.2); bar(1.92, .14, .12, rim, 0, .4, -2.18);
  if (police) {
    bar(1.93, .3, 1.5, new THREE.MeshStandardMaterial({ color: '#d9dde2', metalness: .5, roughness: .3 }), 0, .7, -.1);
    car.userData.red = bar(.55, .13, .24, glow('#ff2030', 4), -.4, 1.57, -.15);
    car.userData.blue = bar(.55, .13, .24, glow('#2060ff', 4), .4, 1.57, -.15);
  }
  car.userData.wheels = wheels;
  return car;
}
