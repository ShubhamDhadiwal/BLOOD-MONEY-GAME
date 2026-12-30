// Original rigged and skinned humanoid with procedural animation. No third-party assets.
import * as THREE from 'three';
import { mergeGeometries } from '../vendor/BufferGeometryUtils.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const DOWN = V(0, -1, 0);
// name, parent, bind position (world)
const BONES = [
  ['hips', null, 0, .98, 0], ['spine', 'hips', 0, 1.14, 0], ['chest', 'spine', 0, 1.34, 0],
  ['neck', 'chest', 0, 1.57, 0], ['head', 'neck', 0, 1.66, 0],
  ['armL', 'chest', .215, 1.48, 0], ['foreL', 'armL', .235, 1.18, 0], ['handL', 'foreL', .245, .91, 0],
  ['armR', 'chest', -.215, 1.48, 0], ['foreR', 'armR', -.235, 1.18, 0], ['handR', 'foreR', -.245, .91, 0],
  ['thighL', 'hips', .1, .94, 0], ['shinL', 'thighL', .11, .52, 0], ['footL', 'shinL', .11, .1, 0],
  ['thighR', 'hips', -.1, .94, 0], ['shinR', 'thighR', -.11, .52, 0], ['footR', 'shinR', -.11, .1, 0]
];
const BI = Object.fromEntries(BONES.map((b, i) => [b[0], i]));

// Loft elliptical rings into a smooth tube. ring = [x,y,z, rx,rz, boneA, boneB, weightB, color]
function loft(rings, seg = 12) {
  const pos = [], col = [], si = [], sw = [], idx = [];
  const c = new THREE.Color();
  rings.forEach(r => {
    const [x, y, z, rx, rz, a, b = a, w = 0, color] = r;
    c.set(color);
    for (let i = 0; i < seg; i++) {
      const t = i / seg * Math.PI * 2;
      pos.push(x + Math.cos(t) * rx, y, z + Math.sin(t) * rz);
      col.push(c.r, c.g, c.b);
      si.push(BI[a], BI[b], 0, 0); sw.push(1 - w, w, 0, 0);
    }
  });
  for (let r = 0; r < rings.length - 1; r++) for (let i = 0; i < seg; i++) {
    const a = r * seg + i, b = r * seg + (i + 1) % seg, d = a + seg, e = b + seg;
    idx.push(a, d, b, b, d, e);
  }
  // close both ends
  for (const [r, flip] of [[0, false], [rings.length - 1, true]]) {
    for (let i = 1; i < seg - 1; i++) {
      const a = r * seg, b = a + i, d = a + i + 1;
      flip ? idx.push(a, d, b) : idx.push(a, b, d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4));
  g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

const geoCache = new Map();
function bodyGeometry(o) {
  const key = JSON.stringify(o);
  if (geoCache.has(key)) return geoCache.get(key);
  const { coat, pants, skin, hair, shirt, boots, long, female, bulk = 1, hat } = o;
  const w = (female ? .9 : 1) * bulk;
  const parts = [];
  // torso, loft goes top to bottom
  parts.push(loft([
    [0, 1.56, -.005, .07, .065, 'neck', 'chest', .5, shirt],
    [0, 1.53, -.005, .15 * w, .085, 'chest', 'chest', 0, coat],
    [0, 1.47, -.005, .215 * w, .11 * w, 'chest', 'chest', 0, coat],
    [0, 1.36, .005, .19 * w, (female ? .135 : .125) * w, 'chest', 'chest', 0, coat],
    [0, 1.22, 0, .15 * w, .1 * w, 'spine', 'chest', .4, coat],
    [0, 1.10, 0, .14 * w, .098 * w, 'spine', 'hips', .3, coat],
    [0, 1.00, 0, (female ? .175 : .16) * w, .115 * w, 'hips', 'spine', .2, long ? coat : '#14100e'],
    [0, .90, 0, .165 * w, .112 * w, 'hips', 'hips', 0, long ? coat : pants]
  ], 16));
  if (long) parts.push(loft([
    [0, .97, 0, .175 * w, .125 * w, 'hips', 'hips', 0, coat],
    [0, female ? .66 : .82, 0, (female ? .215 : .178) * w, (female ? .165 : .13) * w, 'hips', 'hips', 0, coat]
  ], 16));
  // shirt placket
  parts.push(loft([
    [0, 1.52, .082, .045, .012, 'chest', 'chest', 0, shirt],
    [0, 1.38, .12 * w, .022, .012, 'chest', 'chest', 0, shirt]
  ], 8));
  parts.push(loft([[0, 1.64, 0, .056, .058, 'neck', 'head', .5, skin], [0, 1.52, -.008, .062, .06, 'neck', 'chest', .5, skin]]));
  // head
  const H = (y, rx, rz, z = 0, c = skin) => [0, y, z, rx, rz, 'head', 'head', 0, c];
  parts.push(loft([H(1.835, .02, .025), H(1.82, .066, .078), H(1.785, .09, .102), H(1.74, .093, .103, .004), H(1.70, .088, .098, .006),
    H(1.66, .074, .084, .012), H(1.625, .05, .058, .022), H(1.605, .024, .03, .032)], 16));
  // hair shell
  parts.push(loft([H(1.858, .015, .02, -.008, hair), H(1.838, .075, .09, -.01, hair), H(1.795, .101, .114, -.012, hair), H(1.755, .101, .11, -.02, hair)], 16));
  parts.push(loft([H(1.77, .098, .075, -.045, hair), H(female ? 1.52 : 1.68, female ? .1 : .072, .045, -.072, hair)], 12));
  // face
  for (const s of [-1, 1]) {
    parts.push(loft([H(1.748, .014, .006, .101, '#1c1210'), H(1.736, .014, .006, .101, '#1c1210')].map(r => { r[0] = s * .033; return r; }), 8));
    parts.push(loft([H(1.765, .023, .007, .1, hair), H(1.758, .023, .007, .101, hair)].map(r => { r[0] = s * .034; return r; }), 8));
    parts.push(loft([H(1.742, .012, .02, -.004), H(1.70, .01, .016, -.004)].map(r => { r[0] = s * .096; return r; }), 8));
  }
  parts.push(loft([H(1.742, .009, .01, .1), H(1.70, .019, .022, .103), H(1.692, .012, .012, .1)], 8));
  parts.push(loft([H(1.668, .028, .006, .091, '#6f3f3a'), H(1.658, .026, .006, .091, '#6f3f3a')], 8));
  if (hat) parts.push(loft([H(1.80, .14, .15, 0, hat), H(1.79, .14, .15, 0, hat)], 18), loft([H(1.89, .08, .09, -.01, hat), H(1.80, .1, .112, -.005, hat)], 18));
  // arms and legs
  for (const [S, x] of [['L', 1], ['R', -1]]) {
    const A = 'arm' + S, F = 'fore' + S, Hn = 'hand' + S, T = 'thigh' + S, N = 'shin' + S, Ft = 'foot' + S;
    const R = (px, y, r, a, b, wt, c, z = 0, rz = r) => [x * px, y, z, r * w, rz * w, a, b, wt, c];
    parts.push(loft([
      R(.165, 1.515, .045, 'chest', A, .4, coat), R(.215, 1.48, .075, A, 'chest', .35, coat), R(.225, 1.38, .06, A, A, 0, coat),
      R(.233, 1.23, .046, A, F, .2, coat), R(.235, 1.18, .046, A, F, .5, coat), R(.237, 1.12, .048, F, A, .2, coat),
      R(.243, .95, .034, F, F, 0, coat), R(.244, .93, .03, F, Hn, .5, skin)
    ], 10));
    parts.push(loft([R(.245, .93, .026, Hn, Hn, 0, skin, 0, .02), R(.246, .875, .042, Hn, Hn, 0, skin, .005, .024),
      R(.246, .83, .034, Hn, Hn, 0, skin, .012, .022), R(.245, .80, .018, Hn, Hn, 0, skin, .016, .015)], 8));
    parts.push(loft([
      R(.095, .99, .07, 'hips', T, .3, pants), R(.102, .90, .093, T, 'hips', .3, pants), R(.108, .72, .074, T, T, 0, pants),
      R(.11, .57, .055, T, N, .2, pants), R(.11, .52, .055, T, N, .5, pants), R(.11, .46, .056, N, T, .2, pants, -.006),
      R(.11, .36, .06, N, N, 0, pants, -.012), R(.11, .17, .044, N, N, 0, pants), R(.11, .15, .058, N, Ft, .2, boots), R(.11, .06, .055, Ft, Ft, 0, boots)
    ], 12));
    parts.push(loft([R(.11, .09, .055, Ft, Ft, 0, boots, .04, .11), R(.11, .035, .062, Ft, Ft, 0, boots, .055, .14), R(.11, .005, .062, Ft, Ft, 0, '#0a0908', .055, .14)], 12));
  }
  const g = mergeGeometries(parts, false);
  g.computeBoundingSphere();
  geoCache.set(key, g);
  return g;
}

const bodyMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .82, metalness: .03, side: THREE.DoubleSide });
const gunMat = new THREE.MeshStandardMaterial({ color: '#23282e', metalness: .85, roughness: .35 });
const woodMat = new THREE.MeshStandardMaterial({ color: '#3b2618', roughness: .7 });

export function makeGun(kind) {
  const g = new THREE.Group();
  const add = (w, h, d, x, y, z, m = gunMat) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); g.add(b); return b; };
  if (kind === 'pistol') { add(.038, .05, .21, 0, .035, .08); add(.034, .11, .05, 0, -.03, 0, woodMat).rotation.x = .25; g.userData.muzzle = .2; }
  else if (kind === 'smg') { add(.05, .075, .33, 0, .03, .1); add(.025, .025, .16, 0, .04, .34); add(.035, .17, .045, 0, -.08, .13); add(.035, .1, .05, 0, -.045, 0, woodMat); add(.02, .03, .2, 0, .045, -.14); g.userData.muzzle = .43; }
  else { add(.055, .085, .42, 0, .03, .12); add(.032, .032, .42, 0, .045, .52); add(.06, .06, .2, 0, .005, .4, woodMat); add(.045, .1, .24, 0, -.01, -.2, woodMat); add(.035, .1, .05, 0, -.05, 0, woodMat); g.userData.muzzle = .74; }
  return g;
}

export class Humanoid {
  constructor(look = {}) {
    this.look = { coat: '#1b2433', pants: '#15181d', skin: '#b98d72', hair: '#1d140f', shirt: '#7d8794', boots: '#14100e', ...look };
    this.group = new THREE.Group();
    this.tilt = new THREE.Group(); this.group.add(this.tilt);
    const bones = [], world = {};
    for (const [name, parent, x, y, z] of BONES) {
      const b = new THREE.Bone(); b.name = name;
      const p = parent ? world[parent] : V();
      b.position.set(x - p.x, y - p.y, z - p.z);
      world[name] = V(x, y, z);
      if (parent) bones[BI[parent]].add(b);
      bones.push(b);
    }
    this.bones = Object.fromEntries(bones.map(b => [b.name, b]));
    this.world = world;
    const mesh = new THREE.SkinnedMesh(bodyGeometry(this.look), bodyMat);
    mesh.add(bones[0]); mesh.bind(new THREE.Skeleton(bones));
    mesh.frustumCulled = false; mesh.castShadow = true; mesh.receiveShadow = true;
    this.tilt.add(mesh); this.mesh = mesh;
    this.gunHolder = new THREE.Group(); this.bones.chest.add(this.gunHolder);
    this.guns = {}; this.weapon = null;
    this.t = Math.random() * 10; this.phase = 0; this.recoil = 0; this.hit = 0; this.dead = 0; this.melee = 0;
    this.q = BONES.map(() => new THREE.Quaternion());
  }
  setWeapon(kind) {
    if (this.weapon === kind) return;
    this.gunHolder.clear(); this.weapon = kind;
    if (kind) this.gunHolder.add(this.guns[kind] ||= makeGun(kind));
  }
  muzzleWorld(out = V()) {
    this.group.updateMatrixWorld(true);
    const g = this.gunHolder.children[0];
    return g ? g.localToWorld(out.set(0, .04, g.userData.muzzle)) : out.copy(this.group.position).setY(1.4);
  }
  // Two-bone IK in chest space. side is 'L' or 'R'.
  ik(side, target, pole) {
    const arm = this.bones['arm' + side], l1 = .301, l2 = .30;
    const s = arm.position, d = V().subVectors(target, s);
    const dist = THREE.MathUtils.clamp(d.length(), .08, l1 + l2 - .002); d.normalize();
    const cos = THREE.MathUtils.clamp((l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist), -1, 1);
    const perp = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
    const e = d.clone().multiplyScalar(cos).addScaledVector(perp, Math.sqrt(1 - cos * cos));
    const qa = new THREE.Quaternion().setFromUnitVectors(DOWN, e);
    const hand = d.clone().multiplyScalar(dist).sub(e.clone().multiplyScalar(l1)).normalize();
    const qf = new THREE.Quaternion().setFromUnitVectors(DOWN, hand);
    this.q[BI['arm' + side]].copy(qa);
    this.q[BI['fore' + side]].copy(qa.clone().invert().multiply(qf));
  }
  // s: {speed, sprint, crouch, aim, pitch, reload(0..1), drive, cover}
  update(dt, s = {}) {
    this.t += dt;
    const q = this.q, e = new THREE.Euler();
    const set = (n, x = 0, y = 0, z = 0) => q[BI[n]].setFromEuler(e.set(x, y, z));
    BONES.forEach((_, i) => q[i].identity());
    this.recoil = Math.max(0, this.recoil - dt * 7);
    this.hit = Math.max(0, this.hit - dt * 4);
    this.melee = Math.max(0, this.melee - dt * 2.6);
    const hips = this.bones.hips;
    if (this.dead) {
      this.dead = Math.min(1, this.dead + dt * 1.8);
      const k = this.dead * this.dead, dir = this.fallDir || -1;
      this.tilt.rotation.x = dir * k * Math.PI / 2;
      this.tilt.position.y = k * .13;
      set('armL', -.3 * k, 0, 1.1 * k); set('armR', -.5 * k, 0, -.9 * k); set('foreL', -.6 * k); set('thighL', -.35 * k, 0, .12 * k); set('shinL', .7 * k); set('head', 0, .5 * k);
    } else {
      const sp = s.speed || 0, moving = sp > .15, run = sp > 3;
      this.phase += dt * (moving ? 2.2 + sp * 1.35 : 0);
      const p = this.phase, amp = moving ? (run ? Math.min(.95, .5 + sp * .06) : .48) : 0;
      const sw = Math.sin(p) * amp;
      const crouch = s.crouch ? 1 : 0;
      let hy = .98 + (moving ? Math.abs(Math.cos(p)) * (run ? .06 : .03) - .02 : Math.sin(this.t * 1.6) * .006);
      const lean = (s.sprint && moving ? .3 : run ? .16 : 0) + crouch * .38;
      set('spine', lean * .6 + Math.sin(this.t * 1.6) * .012, -sw * .12);
      set('chest', lean * .4 - this.hit * .35, -sw * .1, this.hit * .15);
      set('head', -lean * .8 - this.hit * .3, Math.sin(this.t * .45) * (moving || s.aim ? 0 : .25));
      for (const [S, k] of [['L', 1], ['R', -1]]) {
        const a = sw * k;
        const bend = moving ? Math.max(0, -Math.cos(p) * k) * (run ? 1.6 : .85) + .06 : .03;
        set('thigh' + S, -a - crouch * (S === 'L' ? 1.25 : .55), 0, k * .015);
        set('shin' + S, bend + crouch * (S === 'L' ? 1.6 : 1.7));
        set('foot' + S, a * .4 - (bend - .06) * .3 - crouch * (S === 'L' ? .35 : 1.05));
        set('arm' + S, a * (run ? 1.05 : .7), 0, k * .07);
        set('fore' + S, run ? -1.25 : -.18 - Math.max(0, a) * .3);
      }
      hy -= crouch * .34;
      hips.position.y = hy;
      if (s.drive) {
        hips.position.y = .62;
        for (const S of ['L', 'R']) { set('thigh' + S, -1.45); set('shin' + S, 1.3); }
      }
      // weapon handling
      const gun = this.gunHolder.children[0];
      if (s.drive) {
        this.ik('L', V(.13, -.12, .42), V(1, -1, 0)); this.ik('R', V(-.13, -.12, .42), V(-1, -1, 0));
      } else if (gun && this.melee > 0) {
        const k = Math.sin((1 - this.melee) * Math.PI);
        this.ik('R', V(-.06, .05 + k * .1, .2 + k * .42), V(-1, -.3, -.3));
        q[BI.chest].multiply(new THREE.Quaternion().setFromEuler(e.set(0, k * .6, 0)));
      } else if (gun) {
        const aiming = s.aim || this.recoil > 0;
        const long = this.weapon !== 'pistol';
        if (aiming) {
          const pitch = THREE.MathUtils.clamp(s.pitch || 0, -.8, .8);
          q[BI.chest].multiply(new THREE.Quaternion().setFromEuler(e.set(-pitch * .65, 0, 0)));
          q[BI.spine].multiply(new THREE.Quaternion().setFromEuler(e.set(-lean * .4, 0, 0)));
          this.gunHolder.position.set(-.1, .12 - (long ? .06 : 0), (long ? .3 : .5) - this.recoil * .06);
          this.gunHolder.rotation.set(-this.recoil * .16 - pitch * .35, 0, 0);
        } else if (long) {
          this.gunHolder.position.set(-.1, -.1, .26); this.gunHolder.rotation.set(.3, .6, 0);
        } else {
          this.gunHolder.position.set(-.29, -.45, .07 + sw * -.25); this.gunHolder.rotation.set(1.35, 0, 0);
        }
        let support = null;
        if (s.reload != null) {
          const k = Math.sin(s.reload * Math.PI);
          this.gunHolder.position.set(-.08, -.02, .32); this.gunHolder.rotation.set(-.3, .25, k * .7);
          support = V(.02, -.12 - Math.sin(s.reload * Math.PI * 3) ** 2 * .2, .3);
        }
        const grip = this.gunHolder.position.clone().add(V(0, -.02, -.02));
        const active = aiming || long || s.reload != null;
        if (active) {
          this.ik('R', grip, V(-1, -1, -.2));
          this.ik('L', support || (long ? V(0, -.02, .28).applyEuler(this.gunHolder.rotation).add(this.gunHolder.position) : grip.clone().add(V(.035, -.02, .01))), V(1, -1, -.2));
        } else this.ik('R', grip.add(V(0, .03, -.02)), V(-1, 0, -1));
      }
    }
    const blend = 1 - Math.exp(-dt * (this.recoil > 0 || this.melee > 0 ? 30 : 16));
    BONES.forEach(([n], i) => this.bones[n].quaternion.slerp(q[i], blend));
  }
  die(fromFront = true) { if (!this.dead) { this.dead = .001; this.fallDir = fromFront ? -1 : 1; } }
  revive() { this.dead = 0; this.tilt.rotation.x = 0; this.tilt.position.y = 0; }
}
