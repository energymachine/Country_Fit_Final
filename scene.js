/* Country Fit — 3D layer. Every <div class="stage" data-obj="..."> on the page gets a live 3D object
   drawn exactly where that box sits, so objects never cover the text. */
import * as THREE from 'three';
import {RoomEnvironment} from './lib/RoomEnvironment.js';

const canvas = document.getElementById('scene');
let renderer;
try { renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true, powerPreference: 'high-performance'}); }
catch (e) { document.documentElement.classList.add('no3d'); }

if (renderer) {
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const {PI, sin, cos, min, max, random} = Math;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
const scene = new THREE.Scene();
const pm = new THREE.PMREMGenerator(renderer);
scene.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture;
const FOV = 32, CZ = 12;
const cam = new THREE.PerspectiveCamera(FOV, 1, 0.1, 80);
cam.position.z = CZ;

const LIME = 0x8ee04c;
const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(4, 6, 7); scene.add(key);
const back = new THREE.DirectionalLight(LIME, 3.2); back.position.set(-6, 2, -4); scene.add(back);
const under = new THREE.DirectionalLight(LIME, 0.9); under.position.set(2, -6, 3); scene.add(under);

/* ---------- materials ---------- */
const M = (o) => new THREE.MeshPhysicalMaterial(o);
const chrome = M({color: 0xe8ecef, metalness: 1, roughness: 0.14});
const knurl = M({color: 0xaeb4b8, metalness: 1, roughness: 0.42});
const rubber = M({color: 0x23282a, metalness: 0.05, roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.4});
const lime = M({color: LIME, metalness: 0.05, roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: 0.25});
const neon = new THREE.MeshBasicMaterial({color: 0xb6ff73, toneMapped: false});
const white = M({color: 0xf3f6f0, roughness: 0.4, clearcoat: 0.5});
const gold = M({color: 0xffb80a, metalness: 0.3, roughness: 0.3, clearcoat: 0.8, emissive: 0xff9d00, emissiveIntensity: 0.32});

const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };
const V2 = (a) => a.map(([x, y]) => new THREE.Vector2(x, y));

/* soft light sprite, used as cheap bloom */
const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(180,255,120,.85)'); g.addColorStop(.35, 'rgba(142,224,76,.28)'); g.addColorStop(1, 'rgba(142,224,76,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
const glow = (s, o = .6, z = -1.2) => { const p = new THREE.Sprite(new THREE.SpriteMaterial({map: glowTex, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending})); p.scale.setScalar(s); p.position.z = z; return p; };

/* ---------- gym kit ---------- */
function bumper(r, w, mat) {               // competition bumper plate, axis = x
  const g = new THREE.Group();
  const p = V2([[.1, -w / 2], [r * .34, -w / 2], [r * .4, -w * .28], [r * .72, -w * .28], [r * .79, -w / 2], [r * .95, -w / 2], [r, -w * .34], [r, w * .34], [r * .95, w / 2], [r * .79, w / 2], [r * .72, w * .28], [r * .4, w * .28], [r * .34, w / 2], [.1, w / 2]]);
  g.add(mesh(new THREE.LatheGeometry(p, 72), mat));
  for (const s of [-1, 1]) { const hub = mesh(new THREE.CylinderGeometry(r * .24, r * .24, .02, 40), chrome, 0, s * w * .51, 0); g.add(hub); }
  g.rotation.z = PI / 2; const o = new THREE.Group(); o.add(g); return o;
}
function barbell() {
  const g = new THREE.Group();
  const bar = mesh(new THREE.CylinderGeometry(.045, .045, 2.7, 24), knurl); bar.rotation.z = PI / 2; g.add(bar);
  for (const s of [-1, 1]) {
    const sl = mesh(new THREE.CylinderGeometry(.075, .075, .95, 32), chrome, s * 1.72); sl.rotation.z = PI / 2; g.add(sl);
    const co = mesh(new THREE.CylinderGeometry(.13, .13, .07, 32), chrome, s * 1.24); co.rotation.z = PI / 2; g.add(co);
    let x = 1.38; for (const [r, w, m] of [[.82, .2, lime], [.82, .16, rubber], [.6, .13, white], [.42, .1, rubber]]) { const b = bumper(r, w, m); b.position.x = s * x; g.add(b); x += w * .5 + .1; }
    const cl = mesh(new THREE.CylinderGeometry(.12, .12, .09, 6), lime, s * (x + .02)); cl.rotation.z = PI / 2; g.add(cl);
  }
  return g;
}
const hexShape = (r) => { const s = new THREE.Shape(); for (let i = 0; i < 6; i++) { const a = i * PI / 3 + PI / 6; i ? s.lineTo(cos(a) * r, sin(a) * r) : s.moveTo(cos(a) * r, sin(a) * r); } s.closePath(); return s; };
function dumbbell(m2 = lime) {
  const g = new THREE.Group();
  const pts = []; for (let i = 0; i <= 20; i++) { const t = i / 20 * 2 - 1; pts.push([.085 + .03 * (1 - t * t), t * .5]); }
  const grip = mesh(new THREE.LatheGeometry(V2(pts), 32), chrome); grip.rotation.z = PI / 2; g.add(grip);
  const head = new THREE.ExtrudeGeometry(hexShape(.46), {depth: .42, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 4});
  const band = new THREE.ExtrudeGeometry(hexShape(.535), {depth: .07, bevelEnabled: false});
  for (const s of [-1, 1]) {
    const h = mesh(head, rubber); h.rotation.y = PI / 2; h.position.x = s > 0 ? .54 : -.96; g.add(h);
    const b = mesh(band, m2); b.rotation.y = PI / 2; b.position.x = s * .75 - .035; g.add(b);
    const c = mesh(new THREE.CylinderGeometry(.2, .2, .03, 36), chrome, s * 1.03); c.rotation.z = PI / 2; g.add(c);
  }
  return g;
}
function kettlebell() {
  const g = new THREE.Group(), p = [[0, -.78], [.4, -.78], [.44, -.74]];
  for (let i = 0; i <= 26; i++) { const a = -1.02 + i / 26 * 2.3; p.push([cos(a) * .74, sin(a) * .74 - .1]); }
  p.push([0, .62]);
  g.add(mesh(new THREE.LatheGeometry(V2(p), 72), rubber));
  const curve = new THREE.CatmullRomCurve3([[-.3, .38], [-.44, .62], [-.42, .92], [-.24, 1.08], [0, 1.11], [.24, 1.08], [.42, .92], [.44, .62], [.3, .38]].map(([x, y]) => new THREE.Vector3(x, y, 0)));
  g.add(mesh(new THREE.TubeGeometry(curve, 90, .1, 22), chrome));
  const band = mesh(new THREE.TorusGeometry(.735, .05, 18, 90), lime, 0, -.16); band.rotation.x = PI / 2; g.add(band);
  g.position.y = -.12; const o = new THREE.Group(); o.add(g); return o;
}
const ring = (r, t = .018, m = neon) => mesh(new THREE.TorusGeometry(r, t, 12, 140), m);

/* ---------- objects: each returns {node, w, h, tick(t, view, el)} ; w/h = natural size in units ---------- */
const OBJ = {
  hero() {
    const n = new THREE.Group(), bb = barbell(), kb = kettlebell(), d = dumbbell(), r1 = ring(1.62, .026), r2 = ring(1.9, .01, new THREE.MeshBasicMaterial({color: LIME, transparent: true, opacity: .55}));
    r1.position.z = r2.position.z = -.9; n.add(glow(6.2, .55, -1.6), r1, r2, bb, kb, d);
    kb.scale.setScalar(.52); d.scale.setScalar(.46);
    return {node: n, w: 4.5, h: 4.1, tick(t, v) {
      bb.rotation.set(.12, .55 + sin(t * .35) * .28 + v * .9, .42 + sin(t * .5) * .04); bb.position.y = .12 + sin(t * .8) * .05;
      kb.position.set(1.3, -1.25 + sin(t * .9) * .07, .9); kb.rotation.set(.12, t * .5, .12);
      d.position.set(-1.35, 1.2 + sin(t + 2) * .07, .6); d.rotation.set(t * .4, .7, .5);
      r1.rotation.set(sin(t * .3) * .12, sin(t * .23) * .22, 0); r2.rotation.set(sin(t * .3 + 1) * .3, cos(t * .2) * .3, 0); } };
  },
  kettlebell() {
    const n = new THREE.Group(), kb = kettlebell(), r = ring(1.3), d1 = ring(1.15, .012, chrome);
    r.rotation.x = d1.rotation.x = PI / 2; r.position.y = d1.position.y = -1.12; n.add(glow(4.2, .5), kb, r, d1);
    return {node: n, w: 2.9, h: 2.9, tick(t, v) { kb.position.y = .1 + sin(t * .9) * .08; kb.rotation.set(.1, t * .45 + v * 2, sin(t * .6) * .05); n.rotation.x = .16; } };
  },
  plates() {                                 // team: stacked plates spreading as you scroll
    const n = new THREE.Group(), L = [lime, rubber, white, rubber, lime].map((m, i) => { const b = bumper([1, 1, .8, .62, .46][i], .2, m); n.add(b); return b; });
    n.add(glow(4, .4));
    return {node: n, w: 3.4, h: 2.3, tick(t, v) { const s = .34 + .16 * min(1, max(0, v + .6)); L.forEach((b, i) => { b.position.x = (i - 2) * s * 1.3; b.rotation.x = t * .5 * (i % 2 ? -1 : 1); }); n.rotation.set(.18, .75 + sin(t * .4) * .15, 0); } };
  },
  skyline() {                                // corporate: office blocks with lit windows
    const n = new THREE.Group(), base = new THREE.Group(); n.add(glow(5, .4, -2), base);
    const win = (seed) => { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#0b0f0a'; x.fillRect(0, 0, 64, 128); let s = seed; for (let j = 0; j < 12; j++) for (let i = 0; i < 5; i++) { s = (s * 16807) % 2147483647; const k = s % 10; x.fillStyle = k > 6 ? '#b6ff73' : k > 4 ? '#e9f5df' : '#1b2418'; x.fillRect(6 + i * 11, 6 + j * 10, 7, 6); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
    const tex = [win(11), win(97), win(503)], roof = M({color: 0x1c221a, roughness: .5, metalness: .4}), B = [];
    const H = [[-1.5, -.5, .9], [-1, .1, 1.7], [-.95, -.8, 1.2], [-.35, -.35, 2.5], [.3, .15, 1.45], [.35, -.75, 2], [.95, -.2, 2.1], [1.5, .25, 1.1], [1.5, -.65, 1.5], [-.35, .55, .8], [.95, .65, .7]];
    H.forEach(([x, z, h], i) => { const f = new THREE.MeshStandardMaterial({map: tex[i % 3], emissiveMap: tex[i % 3], emissive: 0xffffff, emissiveIntensity: .75, roughness: .35, metalness: .3}); const g = new THREE.BoxGeometry(.46, h, .46); g.translate(0, h / 2, 0); const m = mesh(g, [f, f, roof, roof, f, f], x, -1.2, z); base.add(m); B.push(m); });
    const pad = mesh(new THREE.CylinderGeometry(2.15, 2.15, .08, 72), roof, 0, -1.25); const rr = ring(2.16, .025); rr.rotation.x = PI / 2; rr.position.y = -1.22; base.add(pad, rr);
    const d = dumbbell(); d.scale.setScalar(.42); n.add(d);
    return {node: n, w: 4.6, h: 3.6, tick(t, v) { const k = min(1, max(.05, 1.25 - max(0, v) * 1.3)); B.forEach((b, i) => { b.scale.y = max(.05, min(1, k * 1.4 - i * .03)); }); base.rotation.y = t * .16; n.rotation.x = .3; d.position.set(0, 1.62 + sin(t) * .06, 0); d.rotation.set(0, t * .8, .3); } };
  },
  mountains() {                              // trekking: Sahyadri-style ridges
    const n = new THREE.Group(), W = 15, D = 6.4, sx = 150, sz = 60, g = new THREE.PlaneGeometry(W, D, sx, sz); g.rotateX(-PI / 2);
    const h2 = (x, y) => { const s = sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
    const ns = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (h2(i, j) * (1 - a) + h2(i + 1, j) * a) * (1 - b) + (h2(i, j + 1) * (1 - a) + h2(i + 1, j + 1) * a) * b; };
    const ridge = (x, y) => { let f = 0, a = .55, q = 1; for (let o = 0; o < 5; o++) { f += a * (1 - Math.abs(ns(x * q + 7.3, y * q + 3.1) * 2 - 1)); a *= .5; q *= 2.05; } return f; };
    const hgt = (x, z) => { const b = ridge(x * .42, z * .5), e = Math.exp(-((z + 1.1) ** 2) / 2.6), pk = Math.exp(-((x - 1.6) ** 2) / 2.2 - ((z + .9) ** 2) / 1.2) * 1.25; return max(0, (b - .42) * 2.6 * e + pk); };
    const P = g.attributes.position, col = [], c = new THREE.Color(), lo = new THREE.Color(0x10200c), mi = new THREE.Color(0x3f7a24), hi = new THREE.Color(0xa9ec6c), tp = new THREE.Color(0xf6fff0);
    for (let i = 0; i < P.count; i++) { const y = hgt(P.getX(i), P.getZ(i)); P.setY(i, y); const k = y / 2.4; k < .4 ? c.lerpColors(lo, mi, k / .4) : k < .8 ? c.lerpColors(mi, hi, (k - .4) / .4) : c.lerpColors(hi, tp, min(1, (k - .8) / .2)); col.push(c.r, c.g, c.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); const ng = g.toNonIndexed(); ng.computeVertexNormals();
    const land = new THREE.Group(); land.add(mesh(ng, new THREE.MeshStandardMaterial({vertexColors: true, roughness: .85, flatShading: true})));
    let bx = 1.6, bz = -.9, by = 0; for (let x = .6; x < 2.6; x += .1) for (let z = -1.8; z < 0; z += .1) { const y = hgt(x, z); if (y > by) { by = y; bx = x; bz = z; } }
    const pole = mesh(new THREE.CylinderGeometry(.018, .018, .75, 10), chrome, bx, by + .32, bz);
    const fg = new THREE.PlaneGeometry(.5, .28, 12, 1); fg.translate(.25, 0, 0); const flag = mesh(fg, new THREE.MeshBasicMaterial({color: 0xb6ff73, side: THREE.DoubleSide, toneMapped: false}), bx, by + .54, bz); const F0 = fg.attributes.position.array.slice();
    const tent = mesh(new THREE.ConeGeometry(.3, .34, 4), lime, -1.9, hgt(-1.9, 1.5) + .15, 1.5); tent.rotation.y = .5; land.add(pole, flag, tent);
    const pts = []; for (let i = 0; i <= 60; i++) { const k = i / 60, x = -2.2 + (bx + 2.2) * k + sin(k * 13) * .42 * (1 - k), z = 1.7 + (bz - 1.7) * k; pts.push(new THREE.Vector3(x, hgt(x, z) + .05, z)); }
    const trail = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 240, .022, 6), neon); land.add(trail);
    const sun = mesh(new THREE.CircleGeometry(1.15, 72), new THREE.MeshBasicMaterial({color: 0xd9ffb0, toneMapped: false}), -2.7, 1.75, -3.6);
    land.position.y = -1.35; land.rotation.x = .1; n.add(glow(8, .7, -3.9), sun, land); n.children[0].position.set(-2.7, 1.7, -3.9);
    return {node: n, w: 9.2, h: 3.7, cover: true, tick(t, v) { land.rotation.y = v * .22 + sin(t * .15) * .05; sun.position.y = 1.25 - v * .9; n.children[0].position.y = sun.position.y;
      const a = fg.attributes.position; for (let i = 0; i < a.count; i++) { const x = F0[i * 3]; a.setZ(i, sin(t * 5 - x * 12) * .07 * x * 2); } a.needsUpdate = true;
      ng && (trail.geometry.setDrawRange(0, Math.floor(trail.geometry.index.count * min(1, max(0, .95 - v)) / 6) * 6)); } };
  },
  stopwatch() {                              // attendance: shows the real time
    const n = new THREE.Group(), w = new THREE.Group(); n.add(glow(4.4, .5), w);
    const body = mesh(new THREE.LatheGeometry(V2([[0, -.17], [1.02, -.17], [1.14, -.1], [1.17, 0], [1.14, .1], [1.04, .17], [.98, .13], [0, .13]]), 90), chrome); body.rotation.x = PI / 2; w.add(body);
    const c = document.createElement('canvas'); c.width = c.height = 768; const x = c.getContext('2d'); x.translate(384, 384); x.fillStyle = '#0c100b'; x.beginPath(); x.arc(0, 0, 384, 0, 7); x.fill();
    for (let i = 0; i < 60; i++) { x.save(); x.rotate(i * PI / 30); x.fillStyle = i % 5 ? '#5d6b55' : '#8ee04c'; x.fillRect(i % 5 ? -3 : -7, -356, i % 5 ? 6 : 14, i % 5 ? 26 : 50); x.restore(); }
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 92px "Saira Condensed",Impact,sans-serif'; [[12, 0, -250], [3, 250, 6], [6, 0, 256], [9, -250, 6]].forEach(([s, a, b]) => x.fillText(s, a, b));
    const ft = new THREE.CanvasTexture(c); ft.colorSpace = THREE.SRGBColorSpace; ft.anisotropy = 8; w.add(mesh(new THREE.CircleGeometry(.985, 90), new THREE.MeshBasicMaterial({map: ft, toneMapped: false}), 0, 0, .14));
    const hand = (l, t, m, z) => { const g = new THREE.BoxGeometry(t, l, .025); g.translate(0, l / 2 - .1, 0); const o = mesh(g, m, 0, 0, z); w.add(o); return o; };
    const hh = hand(.6, .075, white, .165), mm = hand(.86, .05, white, .185), ss = hand(.95, .022, neon, .205); w.add(mesh(new THREE.SphereGeometry(.07, 24, 16), lime, 0, 0, .2));
    w.add(mesh(new THREE.CylinderGeometry(.12, .12, .26, 28), chrome, 0, 1.25)); const btn = mesh(new THREE.CylinderGeometry(.2, .2, .17, 36), lime, 0, 1.45); w.add(btn);
    const rr = ring(1.42, .02); n.add(rr); w.position.y = -.12; rr.position.y = -.12; let press = 0; addEventListener('cf:punch', () => { press = 1; });
    return {node: n, w: 3.1, h: 3.2, tick(t, v) { const d = new Date(), s = d.getSeconds() + d.getMilliseconds() / 1000, m = d.getMinutes() + s / 60, h = d.getHours() % 12 + m / 60; ss.rotation.z = -s * PI / 30; mm.rotation.z = -m * PI / 30; hh.rotation.z = -h * PI / 6;
      press *= .94; btn.position.y = 1.45 - press * .12; w.rotation.set(-.08 + sin(t * .5) * .05, sin(t * .4) * .3 + v * .5, press * .1); rr.scale.setScalar(1 + press * .35 + sin(t * 1.4) * .012); } };
  },
  stars() {                                  // reviews: five gold stars
    const n = new THREE.Group(), s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = PI / 2 + i * PI / 5, r = i % 2 ? .46 : 1; i ? s.lineTo(cos(a) * r, sin(a) * r) : s.moveTo(cos(a) * r, sin(a) * r); } s.closePath();
    const g = new THREE.ExtrudeGeometry(s, {depth: .16, bevelEnabled: true, bevelSize: .09, bevelThickness: .13, bevelSegments: 5}); g.center();
    const S = [-2, -1, 0, 1, 2].map((i) => { const m = mesh(g, gold); m.scale.setScalar(.5 - Math.abs(i) * .045); m.position.set(i * 1.02, -Math.abs(i) * .17, -Math.abs(i) * .25); n.add(m); return m; }); n.add(glow(4.6, .35, -1.6));
    return {node: n, w: 5.3, h: 1.6, tick(t) { S.forEach((m, i) => { m.rotation.set(.05, sin(t * .9 - i * .55) * .75, 0); m.position.y = -Math.abs(i - 2) * .17 + .12 + sin(t * 1.3 - i * .5) * .05; }); } };
  },
  trophy() {                                 // achievements: cup on a podium with confetti
    const n = new THREE.Group(), cup = new THREE.Group(), base = new THREE.Group(); const gl = glow(5, .5, -1.8); gl.material.color.set(0xffd25a); n.add(gl, base, cup);
    const pg = M({color: 0xffb80a, metalness: .55, roughness: .22, clearcoat: .9, emissive: 0xff9500, emissiveIntensity: .22, side: THREE.DoubleSide});
    cup.add(mesh(new THREE.LatheGeometry(V2([[0, -.62], [.36, -.62], [.36, -.54], [.16, -.46], [.09, -.3], [.09, -.12], [.2, -.02], [.44, .16], [.58, .46], [.64, .92], [.68, .94], [.68, .99], [.6, .99], [.55, .5], [.4, .22], [0, .08]]), 72), pg));
    for (const s of [-1, 1]) { const c = new THREE.CatmullRomCurve3([[.6, .84], [.88, .88], [1, .66], [.88, .38], [.5, .24]].map(([x, y]) => new THREE.Vector3(x * s, y, 0))); cup.add(mesh(new THREE.TubeGeometry(c, 50, .05, 14), pg)); }
    const plinth = mesh(new THREE.CylinderGeometry(.42, .48, .26, 48), rubber, 0, -.75); cup.add(plinth);
    [[0, 1.05, lime], [-1.18, .7, white], [1.18, .45, rubber]].forEach(([x, h, m]) => base.add(mesh(new THREE.CylinderGeometry(.58, .62, h, 60), m, x, -1.65 + h / 2, 0)));
    const d = dumbbell(), kb = kettlebell(); d.scale.setScalar(.36); kb.scale.setScalar(.36); d.position.set(1.18, -.93, 0); kb.position.set(-1.18, -.62, 0); base.add(d, kb);
    const N2 = 70, cf = new THREE.InstancedMesh(new THREE.PlaneGeometry(.07, .11), new THREE.MeshBasicMaterial({side: THREE.DoubleSide, toneMapped: false}), N2), q = new THREE.Object3D(), S = []; const cs = [0xb6ff73, 0xffc21a, 0xffffff, 0xff5c8a];
    for (let i = 0; i < N2; i++) { S.push([(random() - .5) * 3.8, random() * 3.6, (random() - .5) * 1.6, random() * 6, .25 + random() * .35]); cf.setColorAt(i, new THREE.Color(cs[i % 4])); } n.add(cf);
    return {node: n, w: 4.1, h: 3.5, tick(t, v) { cup.position.y = .3 + sin(t * 1.1) * .04; cup.rotation.y = t * .55 + v; base.rotation.y = sin(t * .3) * .1; d.rotation.set(0, .5, 0); n.rotation.x = .1;
      S.forEach(([x, y, z, a, sp], i) => { q.position.set(x + sin(t + a) * .12, 1.75 - ((y + t * sp) % 3.4), z); q.rotation.set(t * 2 + a, t * 1.6 + a, a); q.updateMatrix(); cf.setMatrixAt(i, q.matrix); }); cf.instanceMatrix.needsUpdate = true; } };
  },
  lantern() {                                // festives: akash kandil and a row of diyas
    const n = new THREE.Group(), k = new THREE.Group(); const gl = glow(5.4, .75, -1.6); gl.material.color.set(0xffa040); n.add(gl, k);
    const cols = [0xff7a00, 0xff2e74, 0xffc400, 0x8ee04c], paper = cols.map((c) => new THREE.MeshStandardMaterial({color: c, emissive: c, emissiveIntensity: .22, roughness: .6, side: THREE.DoubleSide, flatShading: true})), trim = M({color: 0xffd76a, metalness: .7, roughness: .3, emissive: 0xff9500, emissiveIntensity: .2});
    const R = [[.42, 1.05], [.86, .55], [.86, -.15], [.42, -.65]], at = (r, y, i) => [cos(i * PI / 4) * r, y, sin(i * PI / 4) * r];
    for (let j = 0; j < 3; j++) for (let i = 0; i < 8; i++) { const a = at(...R[j], i), b = at(...R[j], i + 1), c = at(...R[j + 1], i + 1), d = at(...R[j + 1], i); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3)); g.computeVertexNormals(); k.add(mesh(g, paper[j === 1 ? (i % 2 ? 2 : 1) : (i % 2 ? 0 : 3)])); }
    R.forEach(([r, y]) => { const o = mesh(new THREE.TorusGeometry(r, .028, 8, 8), trim, 0, y); o.rotation.x = PI / 2; k.add(o); });
    const tails = []; for (let i = 0; i < 8; i++) { const g = new THREE.PlaneGeometry(.16, 1.05, 1, 10); g.translate(0, -.525, 0); const m = mesh(g, paper[i % 4], ...at(.42, -.66, i)); m.rotation.y = -i * PI / 4 + PI / 2; k.add(m); tails.push([g, g.attributes.position.array.slice()]); }
    k.add(mesh(new THREE.CylinderGeometry(.01, .01, 1, 6), chrome, 0, 1.55));
    const clay = M({color: 0xb9502a, roughness: .7}), fl = [], bowl = new THREE.LatheGeometry(V2([[0, -.12], [.16, -.12], [.3, .02], [.36, .13], [.31, .13], [.22, .02], [0, -.03]]), 40);
    [-1.75, -1.15, 1.15, 1.75].forEach((x, i) => { const y = Math.abs(x) > 1.5 ? -1.35 : -1.55; n.add(mesh(bowl, clay, x, y, .3)); const f = mesh(new THREE.SphereGeometry(.09, 16, 12), new THREE.MeshBasicMaterial({color: 0xffd98a, toneMapped: false}), x, y + .26, .3); f.scale.set(.75, 1.9, .75); const g = glow(1.3, .9, .35); g.position.set(x, y + .26, .4); g.material.color.set(0xffa040); n.add(f, g); fl.push([f, g, i]); });
    return {node: n, w: 4.5, h: 3.9, tick(t, v) { k.position.y = .1; k.rotation.set(0, t * .4 + v, sin(t * .9) * .06); fl.forEach(([f, g, i]) => { const z = 1 + sin(t * 9 + i * 2) * .07 + sin(t * 14 + i) * .05; f.scale.y = 1.9 * z; g.scale.setScalar(1.3 * z); });
      tails.forEach(([g, o], i) => { const a = g.attributes.position; for (let j = 0; j < a.count; j++) a.setZ(j, sin(t * 2.4 + i + o[j * 3 + 1] * 4) * .06 * -o[j * 3 + 1]); a.needsUpdate = true; }); } };
  },
  pins() {                                   // branches: two pins on a small map tile
    const n = new THREE.Group(), map = new THREE.Group(); n.add(glow(4, .4), map);
    const c = document.createElement('canvas'); c.width = 768; c.height = 384; const x = c.getContext('2d'); x.fillStyle = '#141b11'; x.fillRect(0, 0, 768, 384); x.lineCap = 'round'; x.strokeStyle = '#2f3d28'; x.lineWidth = 10; for (let i = -2; i < 10; i++) { x.beginPath(); x.moveTo(i * 90, 0); x.lineTo(i * 90 + 130, 384); x.stroke(); } for (let j = 0; j < 5; j++) { x.beginPath(); x.moveTo(0, 40 + j * 84); x.lineTo(768, 10 + j * 88); x.stroke(); } x.strokeStyle = '#8ee04c'; x.lineWidth = 16; x.beginPath(); x.moveTo(-10, 250); x.bezierCurveTo(200, 120, 480, 330, 780, 130); x.stroke();
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; const side = M({color: 0x263020, roughness: .5}), top = new THREE.MeshStandardMaterial({map: tx, roughness: .6}); map.add(mesh(new THREE.BoxGeometry(4, .16, 2), [side, side, top, side, side, side]));
    const pin = (px, pz, m) => { const g = new THREE.Group(), p = [[0, 0]]; for (let i = 0; i <= 24; i++) { const a = -.62 + i / 24 * (PI / 2 + .62); p.push([cos(a) * .38, sin(a) * .38 + .95]); } g.add(mesh(new THREE.LatheGeometry(V2(p), 48), m), mesh(new THREE.SphereGeometry(.17, 28, 20), white, 0, .97, .28)); g.position.set(px, .1, pz); map.add(g); return g; };
    const a = pin(-1.05, .1, lime), b = pin(1.05, -.1, white);
    return {node: n, w: 4.4, h: 2.6, tick(t, v) { map.rotation.set(.5, sin(t * .35) * .25 + v * .3, 0); map.position.y = -.45; a.position.y = .1 + Math.abs(sin(t * 1.6)) * .16; b.position.y = .1 + Math.abs(sin(t * 1.6 + 1.2)) * .16; } };
  },
  dumbbell() {
    const n = new THREE.Group(), d = dumbbell(), r = ring(1.25); n.add(glow(4, .5), r, d); r.position.z = -.6;
    return {node: n, w: 2.9, h: 2.7, tick(t, v) { d.rotation.set(.3, t * .5 + v * 1.5, .5); r.rotation.y = sin(t * .4) * .35; } };
  }
};

/* ---------- background depth: drifting dust and wide light arcs ---------- */
const N = 420, pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pos[i * 3] = (random() - .5) * 26; pos[i * 3 + 1] = (random() - .5) * 18; pos[i * 3 + 2] = -random() * 12 - 1; }
const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
const dust = new THREE.Points(dg, new THREE.PointsMaterial({color: 0xb6ff73, size: .05, map: glowTex, transparent: true, opacity: .8, depthWrite: false, blending: THREE.AdditiveBlending})); scene.add(dust);
const arcs = [5.2, 6.4, 7.8].map((r, i) => { const a = mesh(new THREE.TorusGeometry(r, .012, 6, 160, PI * (1.1 + i * .2)), new THREE.MeshBasicMaterial({color: LIME, transparent: true, opacity: .16 - i * .03}), (i - 1) * 2, 0, -9 - i); scene.add(a); return a; });

/* ---------- layout: glue objects to their boxes ---------- */
const stages = [...document.querySelectorAll('.stage')].map((el) => ({el, make: OBJ[el.dataset.obj], o: null}));
let W = 1, H = 1, upp = 1, mx = 0, my = 0, tx = 0, ty = 0;
function resize() { W = canvas.clientWidth; H = canvas.clientHeight; renderer.setPixelRatio(min(devicePixelRatio, W < 760 ? 1.5 : 1.75)); renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); upp = 2 * CZ * Math.tan(FOV * PI / 360) / H; }
addEventListener('resize', resize); resize();
addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { tx = e.clientX / W - .5; ty = e.clientY / H - .5; } }, {passive: true});

function draw(t) {
  mx += (tx - mx) * .06; my += (ty - my) * .06;
  for (const s of stages) {
    const r = s.el.getBoundingClientRect(), on = r.width > 0 && r.bottom > -H * .35 && r.top < H * 1.35;
    if (!on) { if (s.o) s.o.node.visible = false; continue; }
    if (!s.o) { s.o = s.make(); s.o.wrap = new THREE.Group(); s.o.wrap.add(s.o.node); scene.add(s.o.wrap); }
    const o = s.o, fit = o.cover ? max(r.width / o.w, r.height / o.h) : min(r.width / o.w, r.height / o.h), v = (r.top + r.height / 2) / H - .5;
    o.node.visible = true; o.wrap.position.set((r.left + r.width / 2 - W / 2) * upp, -(r.top + r.height / 2 - H / 2) * upp, 0);
    o.wrap.scale.setScalar(fit * upp); o.wrap.rotation.set(my * .25, mx * .4, 0); o.tick(t, v);
  }
  const sc = scrollY / H; dust.position.y = (sc * .5) % 3; dust.rotation.z = t * .006; arcs.forEach((a, i) => { a.rotation.z = t * .03 * (i % 2 ? -1 : 1) + sc * .35; });
  renderer.render(scene, cam);
}
window.__cfDraw = draw;                       // lets a test render single frames
document.documentElement.classList.add('has3d');
if (!window.__cfHold) {
  if (RM) { let q = 0; const once = () => { if (!q) q = requestAnimationFrame(() => { q = 0; draw(2); }); }; addEventListener('scroll', once, {passive: true}); addEventListener('resize', once); document.fonts.ready.then(once); once(); }
  else { const t0 = performance.now(); let id = 0; const loop = () => { draw((performance.now() - t0) / 1000); id = requestAnimationFrame(loop); };
    document.addEventListener('visibilitychange', () => { cancelAnimationFrame(id); if (!document.hidden) loop(); }); loop(); }
}
}
