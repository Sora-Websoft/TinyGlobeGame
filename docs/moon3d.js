// Base lunaire : la scène 3D de la 9e boule.
// Les objets viennent de assets/lune_scene.glb (modèles Tripo3D assemblés dans Blender) ; si le fichier manque,
// chaque objet garde son volume provisoire (BUILD).
// Repère : la boule a un rayon 1, le sol lunaire est un disque à y = GY, la caméra regarde l'intérieur de face.
import * as THREE from 'three';
import { GLTFLoader } from './lib/jsm/loaders/GLTFLoader.js';

export const GY = -0.2;            // hauteur du sol au centre
export const LAYOUT = {
  tree:     { x: 0.34,  z: 0.08,  label: 'Parabole' },
  house:    { x: -0.45, z: -0.15, dy: -0.0014, label: 'Dôme habitat' },
  lamp:     { x: 0.02,  z: 0.12,  label: 'Phare' },
  snowman:  { x: 0.1,   z: 0.55,  label: 'Astronaute' },
  pond:     { x: 0.56,  z: 0.42,  label: 'Cratère' },
  house2:   { x: 0.46,  z: -0.42, label: 'Serre lunaire' },
  reindeer: { x: -0.35, z: 0.55,  label: 'Rover' },
  church:   { x: -0.17, z: -0.6,  label: 'Tour de lancement' },
  market:   { x: 0.8,   z: -0.1,  label: 'Module cargo' },
  train:    { x: 0,     z: -0.9,  label: 'Monorail' },
  bigtree:  { x: 0.04,  z: -0.58, label: 'Fusée (finale)' },
  penguin:  { x: 0.27,  z: 0.64,  label: 'Robot' },
  owl:      { x: 0.56,  z: 0.42,  label: 'Extraterrestre' },
  igloo:    { x: -0.66, z: 0.36,  label: 'Drapeau' },
  bear:     { x: -0.05, z: -0.3,  label: 'Lapin de Lune' },
};
const TURN = { house: 0.35, house2: -0.25, reindeer: 0.5, market: -0.5, tree: -0.5 };   // rotation.y (mêmes valeurs que les repères Blender)

// ---- modèles 3D (lune_scene.glb) ----
export const MODEL_URL = new URL('./assets/lune_scene.glb', import.meta.url).href;
// repère Blender → id du jeu
const NODE = { Parabole: 'tree', Dome_habitat: 'house', Phare: 'lamp', Astronaute: 'snowman', Cratere_lumineux: 'pond', Serre: 'house2', Rover: 'reindeer',
  Tour_lancement: 'church', Module_cargo: 'market', Monorail: 'train', Fusee: 'bigtree', Robot: 'penguin', Extraterrestre: 'owl', Drapeau: 'igloo', Lapin_lune: 'bear', Terre: 'moon',
  // objets du ciel (facultatifs) : centrés sur leur repère ; la navette a le nez vers +x
  Satellite: 'plane', Navette: 'sleigh', Comete: 'cloud' };
// pièces séparées dans Blender → noms attendus par l'animation et les lumières
const PART = { fenetre: 'win', lumiere: 'lamp', bassin: 'pool', tissu: 'flag', bras: 'arm' };
const GLOW = { win: 0xffc070, lamp: 0xffd88a, pool: 0x3ac8ff };
// charge le GLB et rend { id: Group } ; chaque groupe est à l'origine, ses pièces gardent leur place relative au repère
export async function loadModels(url = MODEL_URL) {
  const gltf = await new GLTFLoader().loadAsync(url), out = {}, found = [];
  gltf.scene.traverse(o => { if (NODE[o.name]) found.push(o); });
  for (const n of found) {
    const g = new THREE.Group(); g.name = NODE[n.name]; [...n.children].forEach(c => g.add(c));
    g.traverse(o => {
      if (PART[o.name]) o.name = PART[o.name];
      if (!o.isMesh) return;
      if (GLOW[o.name]) { o.material = o.material.clone(); o.material.emissive.setHex(GLOW[o.name]); o.material.emissiveIntensity = 0; }
      if (o.material.transparent) { o.material.depthWrite = false; o.userData.glass = true; }   // verre de la serre
    });
    out[g.name] = g;
  }
  return out;
}

// relief : petites bosses + cratères creusés
const CRATERS = [[0.56, 0.42, 0.17, 0.05], [-0.62, -0.62, 0.12, 0.03], [0.1, -0.2, 0.08, 0.015], [-0.45, 0.48, 0.09, 0.02], [0.72, 0.5, 0.07, 0.015], [0.28, -0.78, 0.1, 0.02]];
export function groundH(x, z) {
  let h = 0.012 * Math.sin(x * 7.1 + 1.3) * Math.cos(z * 6.3) + 0.008 * Math.sin(x * 17 + z * 11);
  const rr = Math.hypot(x, z); h -= 0.04 * Math.max(0, rr - 0.8) + 0.08 * Math.max(0, rr - 1.25) ** 2;   // au-delà de la base, le sol s'abaisse doucement (caché par le verre)
  for (const [cx, cz, r, d] of CRATERS) { const q = Math.hypot(x - cx, z - cz) / r; if (q < 1.35) h += q < 1 ? -d * (1 - q * q) : d * 0.6 * Math.sin((q - 1) / 0.35 * Math.PI); }
  return GY + h;
}

const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, metalness: 0.05, ...o });
function put(obj, x, z, dy = 0) { obj.position.set(x, groundH(x, z) + dy, z); obj.traverse(o => { if (o.isMesh) { o.castShadow = !o.userData.glass; o.receiveShadow = true; } }); return obj; }

// --- volumes provisoires, un par objet ---
const BUILD = {
  tree() { const g = new THREE.Group(), w = M(0xdfe3ea), d = new THREE.Mesh(new THREE.SphereGeometry(0.11, 24, 12, 0, Math.PI * 2, 0, 1.1), M(0xeef1f6, { side: THREE.DoubleSide }));
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, 0.16), w); pole.position.y = 0.08; d.rotation.set(-2.2, 0, 0.3); d.position.set(0, 0.2, 0.02);
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.08), w); ant.position.set(0, 0.2, 0.06); ant.rotation.x = 0.9; g.add(pole, d, ant); return g; },
  house() { const g = new THREE.Group(), dome = new THREE.Mesh(new THREE.SphereGeometry(0.17, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), M(0xf2f4f8, { roughness: 0.4 }));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.012, 8, 40), M(0x9aa6b8)); ring.rotation.x = Math.PI / 2;
    const door = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.12, 16, 1, false, 0, Math.PI), M(0xd8dde6)); door.rotation.set(Math.PI / 2, 0, 0); door.position.set(0, 0, 0.17);
    for (let k = 0; k < 3; k++) { const w = new THREE.Mesh(new THREE.CircleGeometry(0.022, 16), M(0x6ab8ff, { emissive: 0xffc070, emissiveIntensity: 0 })); w.name = 'win'; const a = -0.7 + k * 0.7; w.position.set(Math.sin(a) * 0.165, 0.08, Math.cos(a) * 0.165); w.lookAt(Math.sin(a) * 2, 0.08, Math.cos(a) * 2); g.add(w); }
    g.add(dome, ring, door); return g; },
  lamp() { const g = new THREE.Group(), mast = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.016, 0.34), M(0xc8ccd4)); mast.position.y = 0.17;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.028, 16, 10), M(0xfff2c4, { emissive: 0xffd88a, emissiveIntensity: 0.4 })); head.name = 'lamp'; head.position.y = 0.35;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.03, 12), M(0x8a92a2)); base.position.y = 0.015; g.add(mast, head, base); return g; },
  snowman() { const g = new THREE.Group(), suit = M(0xf6f6f2), body = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.05, 6, 12), suit); body.position.y = 0.06;
    const helm = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 12), suit); helm.position.y = 0.125; const visor = new THREE.Mesh(new THREE.SphereGeometry(0.022, 16, 10, -0.9, 1.8, 0.9, 1.1), M(0xe8a83a, { metalness: 0.8, roughness: 0.2 })); visor.position.set(0, 0.125, 0.012);
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 0.025), M(0xd8d8d0)); pack.position.set(0, 0.075, -0.035); g.add(body, helm, visor, pack); return g; },
  pond() { const g = new THREE.Group(), glow = new THREE.Mesh(new THREE.CircleGeometry(0.07, 24), M(0x7af0ff, { emissive: 0x3ac8ff, emissiveIntensity: 0.3, transparent: true, opacity: 0.8 })); glow.rotation.x = -Math.PI / 2; glow.position.y = 0.005; glow.name = 'pool'; g.add(glow); return g; },
  house2() { const g = new THREE.Group(), glass = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.3, 24, 1, false, 0, Math.PI), M(0xbfe8ff, { transparent: true, opacity: 0.45, roughness: 0.1 }));
    glass.rotation.set(0, 0, Math.PI / 2);
    const gr = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.03, 0.15), M(0x5aa04a)); gr.position.y = 0.015; g.add(gr, glass);
    for (let k = 0; k < 5; k++) { const p = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.06, 8), M(0x4fb84a)); p.position.set(-0.11 + k * 0.055, 0.055, 0); g.add(p); } return g; },
  reindeer() { const g = new THREE.Group(), body = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.09), M(0xe8e0d0)); body.position.y = 0.06;
    for (const [x, z] of [[-0.06, 0.05], [0.06, 0.05], [-0.06, -0.05], [0.06, -0.05]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.02, 16), M(0x3a3a40)); w.rotation.x = Math.PI / 2; w.position.set(x, 0.025, z); g.add(w); }
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.08), M(0xaab)); mast.position.set(0.05, 0.12, 0); const dish = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.012, 12), M(0xffffff)); dish.position.set(0.05, 0.165, 0);
    g.add(body, mast, dish); return g; },
  church() { const g = new THREE.Group(), red = M(0xd8433a), H = 0.62;
    for (const [x, z] of [[-0.035, -0.035], [0.035, -0.035], [-0.035, 0.035], [0.035, 0.035]]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.01, H, 0.01), red); p.position.set(x, H / 2, z); g.add(p); }
    for (let y = 0.05; y < H; y += 0.07) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.008, 0.08), red); r.position.y = y; g.add(r); }
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.012, 0.02), M(0xc8ccd4)); arm.position.set(0.09, H * 0.72, 0); arm.name = 'arm'; g.add(arm); return g; },
  market() { const g = new THREE.Group(); [[0, 0, 0.1, 0.07, 0.08, 0xd8d0b8], [0.02, 0.07, 0.07, 0.05, 0.06, 0xe8a83a], [-0.07, 0, 0.05, 0.05, 0.05, 0x8ab0d8]].forEach(([x, y, w, h, d, c]) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(c)); b.position.set(x, y + h / 2, 0); g.add(b); }); return g; },
  bigtree() { const g = new THREE.Group(), white = M(0xf4f4f6, { roughness: 0.35 }), red = M(0xd8433a), H = 0.62;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, H * 0.7, 24), white); body.position.y = H * 0.35 + 0.04;
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.05, H * 0.22, 24), red); nose.position.y = H * 0.7 + 0.04 + H * 0.11;
    for (let k = 0; k < 4; k++) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.1, 0.06), red); const a = k * Math.PI / 2; f.position.set(Math.cos(a) * 0.065, 0.08, Math.sin(a) * 0.065); f.rotation.y = -a; g.add(f); }
    const win = new THREE.Mesh(new THREE.CircleGeometry(0.016, 16), M(0x6ab8ff)); win.position.set(0, H * 0.55, 0.051); g.add(body, nose, win); return g; },
  penguin() { const g = new THREE.Group(), b = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.045, 0.04), M(0xf2c14e)); b.position.y = 0.04; const h = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 10), M(0xe8e8ee)); h.position.y = 0.08;
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.006, 8, 6), M(0x3ac8ff, { emissive: 0x3ac8ff, emissiveIntensity: 1 })); e.position.set(0, 0.082, 0.018); g.add(b, h, e); return g; },
  owl() { const g = new THREE.Group(), b = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 12), M(0x7aff8a)); b.position.y = 0.025; for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 6), M(0x111111)); e.position.set(s * 0.011, 0.035, 0.026); g.add(e); } g.add(b); return g; },
  igloo() { const g = new THREE.Group(), p = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.16), M(0xcccccc)); p.position.y = 0.08; const f = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.045), M(0x3a6ad8, { side: THREE.DoubleSide })); f.position.set(0.036, 0.135, 0); f.name = 'flag'; g.add(p, f); return g; },
  bear() { const g = new THREE.Group(), w = M(0xf8f4f0), b = new THREE.Mesh(new THREE.SphereGeometry(0.028, 16, 12), w); b.position.y = 0.028; const h = new THREE.Mesh(new THREE.SphereGeometry(0.02, 16, 12), w); h.position.set(0.01, 0.06, 0.01);
    for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.CapsuleGeometry(0.006, 0.03, 4, 8), w); e.position.set(0.01 + s * 0.008, 0.095, 0.01); g.add(e); } g.add(b, h); return g; },
  folk() { return BUILD.snowman(); },
};

export function buildScene(opts = {}) {
  const scene = new THREE.Scene(), objs = {}, anim = {}, MD = opts.models || {};
  // sol : disque subdivisé, relief et petites variations de gris
  const R = 1.9;
  const ring = new THREE.RingGeometry(0.0001, R, 140, 90); ring.rotateX(-Math.PI / 2);
  const pos = ring.attributes.position, col = [];
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), y = groundH(x, z); pos.setY(i, y);
    const n = 0.5 + 0.5 * Math.sin(x * 23 + z * 17) * Math.cos(z * 13 - x * 5), c = 0.34 + 0.06 * n - (y - GY) * 1.0; col.push(c * 1.03, c, c * 0.96); }
  ring.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); ring.computeVertexNormals();
  const ground = new THREE.Mesh(ring, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 })); ground.receiveShadow = true; scene.add(ground);
  // cailloux
  const rockM = M(0x8a8a92, { roughness: 1, flatShading: true });
  for (let k = 0; k < 40; k++) { const a = k * 2.399, r = 0.15 + ((k * 0.618) % 1) * 0.75, x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (Object.values(LAYOUT).some(o => Math.hypot(o.x - x, o.z - z) < 0.12)) continue;
    const s = 0.008 + ((k * 0.37) % 1) * 0.02, m = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), rockM); m.scale.y = 0.6; m.rotation.set(k, k * 2, 0); scene.add(put(m, x, z, s * 0.2)); }
  // objets
  for (const id in LAYOUT) { if (!BUILD[id]) continue; if (opts.only && !opts.only.includes(id)) continue; const L = LAYOUT[id]; const o = MD[id] || BUILD[id](); o.name = id; put(o, L.x, L.z, L.dy || 0); if (TURN[id]) o.rotation.y = TURN[id]; objs[id] = o; scene.add(o); }
  // monorail : rail surélevé en arc derrière la base (le rail du GLB suit la même courbe)
  const pts = []; for (let k = 0; k <= 40; k++) { const a = Math.PI * (0.06 + 0.88 * k / 40), x = -Math.cos(a) * 0.95, z = 0.15 - Math.sin(a) * 0.95; pts.push(new THREE.Vector3(x, groundH(x, z) + 0.2, z)); }
  const curve = new THREE.CatmullRomCurve3(pts); let rail, cars, gap, lift, roll;
  if (MD.train) {   // wagons du GLB : origine sur l'axe du rail, avant vers +x
    rail = MD.train; cars = ['wagon_1', 'wagon_2', 'wagon_3'].map(n => rail.getObjectByName(n)).filter(Boolean); gap = 0.04; lift = 0; roll = 0;
  } else {
    const railM = M(0xc8ccd4); rail = new THREE.Group(); rail.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 0.008, 6), railM));
    for (let k = 0; k <= 40; k += 5) { const p = pts[k], pil = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.01, 0.2), railM); pil.position.set(p.x, p.y - 0.1, p.z); rail.add(pil); }
    cars = []; for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.05, 6, 12), M(k ? 0x3ac8ff : 0xf2f4f8)); rail.add(c); cars.push(c); } gap = 0.03; lift = 0.028; roll = Math.PI / 2;
  }
  rail.name = 'train'; rail.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); scene.add(rail); objs.train = rail;
  anim.train = t => { const u = (t * 0.05) % 1; cars.forEach((c, k) => { const q = Math.max(0, Math.min(1, u - k * gap)), p = curve.getPointAt(q), d = curve.getTangentAt(q); c.position.set(p.x, p.y + lift, p.z); c.rotation.set(0, Math.atan2(-d.z, d.x), roll); c.visible = u - k * gap > 0; }); };
  // rover qui fait des allers-retours
  anim.reindeer = t => { const o = objs.reindeer; if (!o) return; const u = Math.sin(t * 0.25), x = LAYOUT.reindeer.x + u * 0.2, z = LAYOUT.reindeer.z - u * 0.05; o.position.set(x, groundH(x, z), z); o.rotation.y = Math.cos(t * 0.25) > 0 ? -0.25 : Math.PI - 0.25; };
  // lumières : soleil rasant (ombres longues), ciel spatial bleuté, lueur de la Terre
  const sun = new THREE.DirectionalLight(0xfff1e0, 2.4); sun.position.set(-2.4, 1.6, 1.4); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -1.4, right: 1.4, top: 1.4, bottom: -1.4, near: 0.5, far: 7 }); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.01;
  scene.add(sun, new THREE.HemisphereLight(0x8aa0ff, 0x2a2430, 0.45));
  const earthLight = new THREE.DirectionalLight(0x7ab8ff, 0.5); earthLight.position.set(1.5, 1.2, -1); scene.add(earthLight);
  // la Terre dans le ciel
  let earth;
  if (MD.moon) { earth = MD.moon; earth.traverse(o => { if (o.isMesh) { o.material.emissive.setHex(0x0a1a40); o.material.emissiveIntensity = 0.4; } }); }
  else { earth = new THREE.Mesh(new THREE.SphereGeometry(0.16, 48, 32), M(0x3a7ad8, { roughness: 0.6, emissive: 0x0a1a40, emissiveIntensity: 0.4 }));
    earth.add(new THREE.Mesh(new THREE.SphereGeometry(0.161, 48, 32, 0, 1.5, 0.6, 1.2), M(0x5aa04a))); }
  earth.position.set(0.55, 0.62, -1.6); scene.add(earth); objs.moon = earth;
  return { scene, objs, anim, sun, models: MD };
}

export function makeCamera() {
  const cam = new THREE.PerspectiveCamera(36, 1, 0.1, 20); cam.position.set(0, 0.6, 2.62); cam.lookAt(0, -0.04, 0); return cam;
}

// ---- interface pour le jeu : un moteur, une scène, un rendu par image ----
// ---- comète : noyau (modèle) + queue lumineuse ----
const TAIL_DIR = Math.atan2(0.34, 0.94);   // la queue part vers le haut à droite (même sens que l'ancienne queue 2D)
let TAIL_TEX = null, DOT_TEX = null;
function cometTextures() {
  if (TAIL_TEX) return;
  // queue : trois voiles superposés (large bleuté, cœur clair, filet blanc) + halo autour du noyau ; la tête est à (40, 128)
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'), hx = 40, hy = 128, L = 440;
  g.globalCompositeOperation = 'lighter';
  for (const [w0, w1, len, col, al] of [[34, 118, 1, '140,190,255', 0.55], [18, 48, 0.85, '200,235,255', 0.7], [8, 13, 0.55, '255,255,255', 0.75]]) {
    const ex = hx + L * len, gr = g.createLinearGradient(hx, hy, ex, hy); gr.addColorStop(0, `rgba(${col},${al})`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr;
    const mx = hx + L * len * 0.5, wm = (w0 + w1) * 0.55;
    g.beginPath(); g.moveTo(hx, hy - w0); g.quadraticCurveTo(mx, hy - wm, ex, hy - w1); g.lineTo(ex, hy + w1 * 0.6); g.quadraticCurveTo(mx, hy + wm * 0.7, hx, hy + w0); g.closePath(); g.fill();
  }
  const hg = g.createRadialGradient(hx, hy, 0, hx, hy, 62); hg.addColorStop(0, 'rgba(210,235,255,0.85)'); hg.addColorStop(1, 'rgba(160,200,255,0)'); g.fillStyle = hg; g.fillRect(hx - 62, hy - 62, 124, 124);
  TAIL_TEX = new THREE.CanvasTexture(c); TAIL_TEX.colorSpace = THREE.SRGBColorSpace;
  const d = document.createElement('canvas'); d.width = d.height = 64; const q = d.getContext('2d'), dg = q.createRadialGradient(32, 32, 0, 32, 32, 32);
  dg.addColorStop(0, 'rgba(255,255,255,1)'); dg.addColorStop(0.3, 'rgba(225,238,255,0.8)'); dg.addColorStop(1, 'rgba(170,200,255,0)'); q.fillStyle = dg; q.fillRect(0, 0, 64, 64);
  DOT_TEX = new THREE.CanvasTexture(d); DOT_TEX.colorSpace = THREE.SRGBColorSpace;
}
function makeComet(nucleus) {
  cometTextures();
  const g = new THREE.Group(), add = { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false };
  const PX = 0.39 / 440;   // 440 px de queue ≈ 0,39 unité (la longueur de l'ancienne queue 2D, vue à cette distance)
  const geo = new THREE.PlaneGeometry(512 * PX, 256 * PX); geo.translate((256 - 40) * PX, 0, 0);
  const tail = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: TAIL_TEX, ...add })); tail.rotation.z = TAIL_DIR; tail.position.z = -0.03; tail.renderOrder = 1;
  const N = 10, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); pg.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const dots = new THREE.Points(pg, new THREE.PointsMaterial({ map: DOT_TEX, size: 0.035, vertexColors: true, ...add })); dots.position.z = -0.02; dots.renderOrder = 2; dots.frustumCulled = false;
  nucleus.position.set(0, 0, 0); nucleus.scale.setScalar(1.3); nucleus.visible = true;
  g.add(tail, dots, nucleus);
  const L = 0.39, cx = Math.cos(TAIL_DIR), cy = Math.sin(TAIL_DIR);
  g.userData.tick = (t, k) => {
    nucleus.rotation.set(t * 0.3 + k, t * 0.45 + k * 2, 0.4);
    for (let i = 0; i < N; i++) { const u = (t * 0.3 + i / N + k * 0.37) % 1, off = Math.sin(i * 2.3 + t * 1.7) * 0.06 * u, b = (1 - u) * 0.9;
      pos[i * 3] = cx * L * u - cy * off; pos[i * 3 + 1] = cy * L * u + cx * off; pos[i * 3 + 2] = 0; col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = b; }
    pg.attributes.position.needsUpdate = true; pg.attributes.color.needsUpdate = true;
  };
  return g;
}

// le jeu appelle createMoonAsync() : charge les modèles puis crée le moteur (volumes provisoires si le GLB échoue)
export async function createMoonAsync(url = MODEL_URL) {
  let models = null;
  try { models = await loadModels(url); } catch (e) { console.warn('lune 3D : modèles absents, volumes provisoires', e); }
  return createMoon({ models });
}
export function createMoon(opts = {}) {
  // pas de « high-performance » : sur un téléphone, ça réveille la grosse puce graphique pour rien (chauffe, batterie)
  const R = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  R.setPixelRatio(1); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  R.shadowMap.autoUpdate = false; let shadowTick = 0;   // ombres recalculées une image sur deux (voir render)
  R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 0.95; R.setClearColor(0x000000, 0);
  const { scene, objs, anim, sun, models: MD } = buildScene(opts), cam = makeCamera(), root = new THREE.Group();
  while (scene.children.length) root.add(scene.children[0]); scene.add(root);
  sun.shadow.mapSize.set(1024, 1024);
  const lights = root.children.filter(o => o.isLight), hemi = lights.find(o => o.isHemisphereLight);
  const lampLight = new THREE.PointLight(0xffd28a, 0, 0.9, 1.6); lampLight.position.set(LAYOUT.lamp.x, groundH(LAYOUT.lamp.x, LAYOUT.lamp.z) + 0.34, LAYOUT.lamp.z); root.add(lampLight);
  const base = {}; for (const id in objs) base[id] = objs[id].scale.clone();
  const glows = []; root.traverse(o => { if (o.isMesh && ['win', 'lamp', 'pool', 'flag'].includes(o.name)) glows.push(o); });
  const arm = objs.church && objs.church.getObjectByName('arm');
  // ciel : satellite et navette (modèles du GLB s'il y en a, sinon volumes provisoires)
  const sat = MD.plane || new THREE.Group(); if (!MD.plane) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.05), M(0xe8b84a, { metalness: 0.6, roughness: 0.3 })); sat.add(b);
    for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.004, 0.05), M(0x2a4aa8, { metalness: 0.4, roughness: 0.4 })); p.position.x = s * 0.09; sat.add(p); } }
  const shuttle = MD.sleigh || new THREE.Group(); if (!MD.sleigh) { const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.12, 6, 12), M(0xf4f4f6)); b.rotation.z = Math.PI / 2; const w = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.006, 0.12), M(0xd8d8e0)); w.position.x = -0.02;
    const n = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.04, 12), M(0x2a2a30)); n.rotation.z = -Math.PI / 2; n.position.x = 0.1; shuttle.add(b, w, n); }
  sat.visible = shuttle.visible = false; scene.add(sat, shuttle);
  // l'astronaute promeneur a sa propre vignette (le modèle de l'astronaute, vu de trois quarts)
  const folkIcon = MD.snowman ? MD.snowman.clone() : BUILD.snowman(); folkIcon.position.set(0, 0, 0); folkIcon.rotation.set(0, -0.6, 0); folkIcon.scale.setScalar(1); folkIcon.visible = false; scene.add(folkIcon);
  // comètes : noyau 3D + queue lumineuse en 3D (plan additif juste derrière le noyau) + grains qui s'en échappent.
  // Dans le ciel (plan z = -1,2) : la Terre, plus loin, passe derrière la queue ; la base, plus près, reste devant.
  const comets = MD.cloud ? [0, 1, 2].map(k => makeComet(k ? MD.cloud.clone() : MD.cloud)) : []; comets.forEach(c => { c.visible = false; scene.add(c); });
  const cometIcon = MD.cloud ? MD.cloud.clone() : null; if (cometIcon) { cometIcon.visible = false; scene.add(cometIcon); }
  const EXTRA = { plane: sat, sleigh: shuttle, folk: folkIcon }; if (cometIcon) EXTRA.cloud = cometIcon;
  // promeneurs : l'astronaute (modèle partagé, cloné) ou son volume provisoire
  const walkers = []; const walker = () => { const w = MD.snowman ? MD.snowman.clone() : BUILD.snowman(); w.position.set(0, 0, 0); w.rotation.set(0, 0, 0); w.scale.setScalar(0.8); w.traverse(o => { if (o.isMesh) o.castShadow = true; }); root.add(w); walkers.push(w); return w; };
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 1.2), tmp = new THREE.Vector3();
  const skyAt = (x, y) => { ray.setFromCamera(new THREE.Vector2(x, -y), cam); return ray.ray.intersectPlane(plane, tmp) ? tmp.clone() : null; };
  let size = 0;
  function render(st) {
    if (st.px !== size) { size = st.px; R.setSize(size, size, false); }
    root.rotation.y = st.yaw || 0; root.rotation.x = st.pitch || 0;
    const n = st.night || 0, gl = st.glow || 0;
    sun.intensity = 2.4 * (1 - 0.7 * n); hemi.intensity = 0.45 - 0.2 * n; lampLight.intensity = 0.25 + 1.6 * gl;
    for (const id in objs) { const k = st.show[id] ?? 0, o = objs[id]; o.visible = k > 0.002; if (o.visible && base[id]) o.scale.copy(base[id]).multiplyScalar(Math.max(0.001, k)); }
    objs.owl && (objs.owl.position.y = groundH(LAYOUT.owl.x, LAYOUT.owl.z) - 0.03 + 0.03 * Math.max(0, Math.sin(st.t * 0.7)));
    for (const o of glows) { const k = o.name === 'win' ? 0.2 + 2.2 * gl : o.name === 'lamp' ? 0.4 + 3 * gl : o.name === 'pool' ? 0.3 + 1.2 * gl : null; if (k !== null) o.material.emissiveIntensity = k; else if (o.name === 'flag') o.rotation.y = Math.sin(st.t * 2) * 0.25; }
    for (const k in anim) anim[k](st.t);
    // fusée : décollage de la finale
    if (objs.bigtree) { const L = st.launch || 0; objs.bigtree.position.y = groundH(LAYOUT.bigtree.x, LAYOUT.bigtree.z) + L * L * 2.4; objs.bigtree.position.x = LAYOUT.bigtree.x + (L > 0 ? Math.sin(st.t * 40) * 0.002 : 0);
      if (arm) arm.rotation.y = Math.min(1, L * 8) * 1.2; }   // le bras de la tour s'écarte vers l'arrière au décollage
    // promeneurs : x du jeu (−1..1) → chemin devant la base
    const F = st.folk || []; while (walkers.length < F.length) walker();
    walkers.forEach((w, i) => { const f = F[i]; w.visible = !!f; if (!f) return; const x = f.x / 1.57, z = 0.8 + 0.03 * Math.sin(i * 2.3); w.position.set(x, groundH(x, z) + Math.abs(Math.sin(st.t * 5 + i)) * 0.012 * (f.walk || 0), z); w.rotation.y = f.dir > 0 ? Math.PI / 2 : -Math.PI / 2; w.scale.setScalar(0.8 * (f.k ?? 1)); });
    sat.visible = !!st.plane; if (st.plane) { const p = skyAt(st.plane.x, st.plane.y); if (p) sat.position.copy(p); sat.rotation.set(0.3, st.t * 0.4, 0.2); }
    shuttle.visible = !!st.sleigh; if (st.sleigh) { const p = skyAt(st.sleigh.x, st.sleigh.y); if (p) shuttle.position.copy(p); shuttle.rotation.set(0, 0, Math.sin(st.t * 1.3) * 0.08); }
    comets.forEach((c, k) => { const q = st.comets && st.comets[k]; c.visible = !!q && q.a > 0.002; if (!c.visible) return; const p = skyAt(q.x, q.y); if (p) c.position.copy(p);
      c.scale.setScalar(q.a); c.userData.tick(st.t, k); });
    if ((shadowTick++ & 1) === 0) R.shadowMap.needsUpdate = true;
    R.render(scene, cam); return R.domElement;
  }
  // position d'un objet à l'écran (coordonnées du jeu : −1..1, y vers le bas)
  function proj(id, dy = 0.05) { const L = LAYOUT[id]; if (!L) return null; const v = new THREE.Vector3(L.x, groundH(L.x, L.z) + dy, L.z); v.applyMatrix4(root.matrixWorld).project(cam); return { x: v.x, y: -v.y }; }
  // vignette d'un objet seul (boutique)
  const icam = new THREE.PerspectiveCamera(30, 1, 0.01, 20);
  function icon(id, px = 192) {
    const o = objs[id] || EXTRA[id]; if (!o) return null; const keep = []; root.traverse(c => { if (c !== root && c.parent === root) { keep.push([c, c.visible]); c.visible = c === o || !!c.isLight; } }); [sat, shuttle, folkIcon, cometIcon, ...comets].filter(Boolean).forEach(c => { keep.push([c, c.visible]); c.visible = false; }); walkers.forEach(w => { keep.push([w, w.visible]); w.visible = false; });
    // objets du ciel : posés à l'origine, de trois quarts, le temps de la vignette
    const pose = EXTRA[id] && id !== 'folk' ? [o.position.clone(), o.rotation.clone()] : null; if (pose) { o.position.set(0, 0, 0); o.rotation.set(id === 'plane' ? 0.35 : 0.15, id === 'plane' ? 0.7 : -0.5, 0); }
    const ry = root.rotation.y; root.rotation.y = 0; o.visible = true; const sc = o.scale.clone(); if (base[id]) o.scale.copy(base[id]); root.updateMatrixWorld(true); scene.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(o), c = box.getCenter(new THREE.Vector3()), r = box.getSize(new THREE.Vector3()).length() * 0.55;
    icam.position.set(c.x + r * 0.9, c.y + r * 0.7, c.z + r * 2.5); icam.lookAt(c); const ks = size; R.setSize(px, px, false); R.shadowMap.needsUpdate = true; R.render(scene, icam);
    const out = document.createElement('canvas'); out.width = out.height = px; out.getContext('2d').drawImage(R.domElement, 0, 0);
    if (pose) { o.position.copy(pose[0]); o.rotation.copy(pose[1]); }
    o.scale.copy(sc); root.rotation.y = ry; keep.forEach(([c, v]) => c.visible = v); if (ks) R.setSize(ks, ks, false); size = ks; return out;
  }
  // on quitte la Lune : tout ce que la carte graphique garde (modèles, textures, ombres, contexte WebGL) est rendu
  function dispose() {
    const seen = new Set();
    scene.traverse(o => { if (o.geometry && !seen.has(o.geometry)) { seen.add(o.geometry); o.geometry.dispose(); }
      const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
      for (const m of ms) { if (seen.has(m)) continue; seen.add(m); for (const k in m) { const v = m[k]; if (v && v.isTexture && !seen.has(v)) { seen.add(v); v.dispose(); } } m.dispose(); } });
    if (sun.shadow && sun.shadow.map) sun.shadow.map.dispose();
    R.dispose(); try { R.forceContextLoss(); } catch (e) {}
  }
  return { render, proj, icon, dispose, LAYOUT, has: { cloud: comets.length > 0, plane: !!MD.plane, sleigh: !!MD.sleigh } };
}
