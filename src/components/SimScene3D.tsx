// Realistic 3D view of the Flood Simulator's model streets (three.js, lazy-loaded).
// Everything is driven by the engine frame for the current minute:
//  • water on each street rises to the model depth (exaggerated for visibility) and its surface drifts toward the inlet
//  • surface particles run along the street into the inlet at a speed/amount set by the street's drained L/min;
//    where the inlet is partly blocked and water is ponding, particles swirl and back up at the grate
//  • particles travel through the drain line to the junction, then split: diverted share → treatment plant (teal),
//    bypass share → nala → Narmada (brown), with a plume in the river sized by the bypass
//  • rain falls while the storm runs, with splash rings on the water; the river current always moves.
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GEO } from './FloodMap';
import type { Frame, Street, StreetId } from '../lib/engine';

const X = (x: number) => x / 10 - 40, Z = (y: number) => y / 10 - 23.5;
const V = (x: number, y: number, h = 0) => new THREE.Vector3(X(x), h, Z(y));
const DEPTH_Y = (cm: number) => 0.16 + Math.min(cm, 14) * 0.075; // visual exaggeration: 8 cm ≈ 0.76 units

function canvasTex(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, repeat?: [number, number]) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d')!);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (repeat) t.repeat.set(...repeat); return t;
}
const noise = (c: CanvasRenderingContext2D, w: number, h: number, base: string, n: number, a: number) => {
  c.fillStyle = base; c.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { const v = Math.random() * 255 | 0; c.fillStyle = `rgba(${v},${v},${v},${a})`; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); } };

export interface SimProps { frame: Frame | null; streets: Street[]; selected: StreetId; onSelect: (s: StreetId) => void; raining: boolean; labels: Record<StreetId, string> }

export default function SimScene3D(props: SimProps) {
  const host = useRef<HTMLDivElement>(null); const tagsEl = useRef<HTMLDivElement>(null); const P = useRef(props); P.current = props;
  useEffect(() => {
    const el = host.current!; const W0 = el.clientWidth, H0 = el.clientHeight;
    const r = new THREE.WebGLRenderer({ antialias: true }); r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(W0, H0);
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; el.appendChild(r.domElement);
    const sc = new THREE.Scene(); sc.background = new THREE.Color('#B9C4C9'); sc.fog = new THREE.Fog('#B9C4C9', 60, 130);
    const pm = new THREE.PMREMGenerator(r); sc.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    const cam = new THREE.PerspectiveCamera(46, W0 / H0, 0.1, 300); { const f = Math.max(1, 1.75 / (W0 / H0)); cam.position.set(-2 * f, 36 * f, 40 * f); }
    const ctl = new OrbitControls(cam, r.domElement); ctl.target.set(0, 0, -3); ctl.enableDamping = true; ctl.maxPolarAngle = 1.35; ctl.minDistance = 12; ctl.maxDistance = 120;
    sc.add(new THREE.HemisphereLight('#E8EEF2', '#6B6250', 1.0));
    const sun = new THREE.DirectionalLight('#FFF1D6', 1.5); sun.position.set(-25, 40, 18); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -50, right: 50, top: 40, bottom: -40 }); sun.shadow.bias = -0.0005; sc.add(sun);
    const rnd = (() => { let s = 11; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();

    // ground
    const gTex = canvasTex(256, 256, (c) => noise(c, 256, 256, '#8C9A6B', 5000, .12), [14, 10]);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(100, 70), new THREE.MeshStandardMaterial({ map: gTex, roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; ground.receiveShadow = true; sc.add(ground);
    // pavement blocks (plots) under buildings
    const pave = new THREE.MeshStandardMaterial({ map: canvasTex(128, 128, (c) => { noise(c, 128, 128, '#C9C2B2', 1500, .1); c.strokeStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i <= 128; i += 32) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 128); c.moveTo(0, i); c.lineTo(128, i); c.stroke(); } }, [1, 1]), roughness: .95 });
    const PLOTS: [number, number, number, number][] = [[60, 140, 380, 55], [460, 70, 280, 120], [60, 275, 220, 40], [300, 275, 420, 40], [40, 10, 700, 46]];
    const winTex = (hue: string) => canvasTex(64, 128, (c) => { c.fillStyle = hue; c.fillRect(0, 0, 64, 128); for (let y = 8; y < 128; y += 16) for (let x = 6; x < 64; x += 14) { c.fillStyle = Math.random() < .25 ? '#F6D58A' : '#3C4A55'; c.fillRect(x, y, 8, 9); } });
    const hues = ['#D9C7A7', '#C8B49A', '#E2D6C0', '#BFA98A', '#D3C3B0', '#C9B9A0'].map(winTex);
    PLOTS.forEach(([x, y, w, h]) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(w / 10, .12, h / 10), pave); p.position.set(X(x + w / 2), .06, Z(y + h / 2)); p.receiveShadow = true; sc.add(p);
      for (let bx = x + 6; bx < x + w - 20; bx += 26 + rnd() * 10) {
        const bw = 1.8 + rnd() * 1.2, bd = Math.min(h / 10 - .8, 2 + rnd() * 2), bh = 1.4 + rnd() * rnd() * 4.5; const tex = hues[Math.floor(rnd() * hues.length)].clone(); tex.repeat.set(Math.max(1, bw / 1.2), Math.max(1, bh / 2.2)); tex.needsUpdate = true;
        const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), [tex, tex, null, null, tex, tex].map((m) => new THREE.MeshStandardMaterial(m ? { map: m, roughness: .85 } : { color: '#9E8E78', roughness: .9 })));
        b.position.set(X(bx) + bw / 2, .12 + bh / 2, Z(y + h / 2) + (rnd() - .5) * .6); b.castShadow = true; b.receiveShadow = true; sc.add(b);
        if (rnd() < .5) { const tank = new THREE.Mesh(new THREE.CylinderGeometry(.25, .25, .5, 10), new THREE.MeshStandardMaterial({ color: '#2F3B46' })); tank.position.set(b.position.x + .3, .12 + bh + .25, b.position.z); sc.add(tank); }
      }
    });
    // streets: asphalt, lane markings, kerbs, inlets
    const asphalt = canvasTex(256, 64, (c) => { noise(c, 256, 64, '#3D3F42', 4000, .18); c.fillStyle = '#E8E2C8'; for (let x = 8; x < 256; x += 40) c.fillRect(x, 30, 22, 3); }, [6, 1]);
    const kerbM = new THREE.MeshStandardMaterial({ color: '#B8B3A6', roughness: .9 });
    const streetMeshes: THREE.Mesh[] = []; const waters: Record<string, THREE.Mesh> = {}; const swirlAt: Record<string, THREE.Vector3> = {};
    const waterNormal = canvasTex(256, 256, (c) => { c.fillStyle = 'rgb(128,128,255)'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 260; i++) { const x = Math.random() * 256, y = Math.random() * 256, rr = 4 + Math.random() * 18; const g = c.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, 'rgba(160,150,255,.5)'); g.addColorStop(1, 'rgba(128,128,255,0)'); c.fillStyle = g; c.fillRect(x - rr, y - rr, rr * 2, rr * 2); } });
    const ids = Object.keys(GEO) as StreetId[];
    ids.forEach((id) => { const g = GEO[id]; const w = g.w / 10, d = g.h / 10, cx = X(g.x + g.w / 2), cz = Z(g.y + g.h / 2);
      const tex = asphalt.clone(); tex.repeat.set(w / 6, 1); tex.needsUpdate = true;
      const s = new THREE.Mesh(new THREE.BoxGeometry(w, .14, d), new THREE.MeshStandardMaterial({ map: tex, roughness: .8 })); s.position.set(cx, .07, cz); s.receiveShadow = true; s.userData.id = id; sc.add(s); streetMeshes.push(s);
      for (const sgn of [-1, 1]) { const k = new THREE.Mesh(new THREE.BoxGeometry(w + .4, .32, .22), kerbM); k.position.set(cx, .16, cz + sgn * (d / 2 + .11)); k.castShadow = true; sc.add(k); }
      for (const sgn of [-1, 1]) { const k = new THREE.Mesh(new THREE.BoxGeometry(.22, .32, d + .4), kerbM); k.position.set(cx + sgn * (w / 2 + .11), .16, cz); sc.add(k); }
      const grate = new THREE.Mesh(new THREE.BoxGeometry(1, .05, 1), new THREE.MeshStandardMaterial({ map: canvasTex(32, 32, (c) => { c.fillStyle = '#1F2326'; c.fillRect(0, 0, 32, 32); c.fillStyle = '#5A5F63'; for (let i = 2; i < 32; i += 6) c.fillRect(i, 2, 3, 28); }), metalness: .6, roughness: .5 }));
      grate.position.copy(V(g.inlet[0], g.inlet[1], .16)); sc.add(grate); swirlAt[id] = V(g.inlet[0], g.inlet[1]);
      const nt = waterNormal.clone(); nt.repeat.set(w / 4, d / 4); nt.needsUpdate = true;
      const wm = new THREE.Mesh(new THREE.BoxGeometry(w - .1, 1, d - .1), new THREE.MeshPhysicalMaterial({ color: '#5C88A8', roughness: .06, metalness: 0, transmission: .15, transparent: true, opacity: .86, normalMap: nt, normalScale: new THREE.Vector2(.6, .6), envMapIntensity: 1.3, clearcoat: 1 }));
      wm.position.set(cx, .14, cz); wm.scale.y = .001; wm.userData = { level: 0 }; sc.add(wm); waters[id] = wm; });
    // debris on partly blocked inlets
    const debris = new THREE.Group(); sc.add(debris);
    const debrisFor = (streets: Street[]) => { debris.clear(); streets.forEach((t) => { if (t.blocked <= 0) return; const g = GEO[t.id]; const n = Math.round(t.blocked * 24);
      for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.12 + rnd() * .22, .05, .1 + rnd() * .2), new THREE.MeshStandardMaterial({ color: ['#6B4F2A', '#8A6B3A', '#C2C7B8', '#3E6B3A'][i % 4] })); m.position.copy(V(g.inlet[0], g.inlet[1], .2)).add(new THREE.Vector3((rnd() - .5) * 1.1, 0, (rnd() - .5) * 1.1)); m.rotation.y = rnd() * 3; debris.add(m); } }); };

    // drain line (open concrete channel) from inlets → junction → nala → river, and a branch to treatment
    const J = V(740, 352, .3), OUT = V(700, 418, .1), PLANT = V(775, 300, .3);
    const paths: Record<string, THREE.CurvePath<THREE.Vector3>> = {};
    const poly = (pts: THREE.Vector3[]) => { const cp = new THREE.CurvePath<THREE.Vector3>(); for (let i = 0; i < pts.length - 1; i++) cp.add(new THREE.LineCurve3(pts[i], pts[i + 1])); return cp; };
    paths.school = poly([V(380, 103, .3), V(448, 103, .3), V(448, 62, .3), V(752, 62, .3), V(752, 340, .3), J]); paths.market = poly([V(660, 235, .3), V(752, 235, .3), V(752, 340, .3), J]); paths.riverside = poly([V(540, 352, .3), J]);
    const nala = new THREE.CubicBezierCurve3(J, V(760, 380, .25), V(720, 395, .2), OUT); const toPlant = new THREE.LineCurve3(J, PLANT);
    const chanM = new THREE.MeshStandardMaterial({ color: '#6B7280', roughness: .6, transparent: true, opacity: .5 });
    [...Object.values(paths).flatMap((p) => p.curves), nala, toPlant].forEach((c) => { const t = new THREE.Mesh(new THREE.TubeGeometry(c as THREE.Curve<THREE.Vector3>, 24, .38, 10, false), chanM); sc.add(t); });
    const junction = new THREE.Mesh(new THREE.CylinderGeometry(.7, .7, .5, 16), new THREE.MeshStandardMaterial({ color: '#E7E2D6' })); junction.position.copy(J); sc.add(junction);
    const plant = new THREE.Group(); [0, 1].forEach((i) => { const tnk = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, .9, 24), new THREE.MeshStandardMaterial({ color: '#D7D2C6' })); tnk.position.set(PLANT.x + i * 3.2 - .4, .45, PLANT.z - 1.6); tnk.castShadow = true;
      const wt = new THREE.Mesh(new THREE.CircleGeometry(1.25, 24), new THREE.MeshStandardMaterial({ color: '#2F8F86', roughness: .1 })); wt.rotation.x = -Math.PI / 2; wt.position.set(tnk.position.x, .91, tnk.position.z); plant.add(tnk, wt); }); sc.add(plant);

    // river with current
    const rTex = canvasTex(256, 256, (c) => { c.fillStyle = '#3F6F7F'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 400; i++) { c.strokeStyle = `rgba(200,230,235,${.04 + Math.random() * .12})`; c.lineWidth = 1 + Math.random() * 2; const x = Math.random() * 256, y = Math.random() * 256; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 10, y - 3, x + 26 + Math.random() * 20, y); c.stroke(); } }, [6, 1.5]);
    const rNorm = waterNormal.clone(); rNorm.repeat.set(8, 2); rNorm.needsUpdate = true;
    const river = new THREE.Mesh(new THREE.PlaneGeometry(100, 9, 1, 1), new THREE.MeshPhysicalMaterial({ map: rTex, normalMap: rNorm, roughness: .12, metalness: .05, clearcoat: .8, envMapIntensity: 1.2 }));
    river.rotation.x = -Math.PI / 2; river.position.set(0, .02, Z(444)); river.receiveShadow = true; sc.add(river);
    const bank = new THREE.Mesh(new THREE.BoxGeometry(100, .3, .8), new THREE.MeshStandardMaterial({ color: '#7B6E57' })); bank.position.set(0, .1, Z(400)); sc.add(bank);
    const plume = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshStandardMaterial({ color: '#7A5A32', transparent: true, opacity: .7, roughness: .4 })); plume.rotation.x = -Math.PI / 2; plume.position.set(OUT.x, .05, OUT.z + 1.6); plume.scale.setScalar(.01); sc.add(plume);
    // trees
    for (let i = 0; i < 46; i++) { const t = new THREE.Group(); const tr = new THREE.Mesh(new THREE.CylinderGeometry(.08, .12, .9, 6), new THREE.MeshStandardMaterial({ color: '#5A4632' })); tr.position.y = .45;
      const cr = new THREE.Mesh(new THREE.IcosahedronGeometry(.6 + rnd() * .5, 0), new THREE.MeshStandardMaterial({ color: ['#4F7A3A', '#5E8C44', '#3F6B35'][i % 3], flatShading: true })); cr.position.y = 1.2; cr.castShadow = true; t.add(tr, cr);
      const onBank = i < 26; t.position.set(onBank ? -46 + rnd() * 92 : X(20 + rnd() * 30), 0, onBank ? Z(392) + rnd() * 1.5 : Z(60 + rnd() * 330)); sc.add(t); }

    // particles (instanced): street surface flow, drain flow, split flow
    const dot = new THREE.SphereGeometry(.15, 8, 6);
    const mk = (n: number, color: string, emissive = .4) => { const m = new THREE.InstancedMesh(dot, new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: emissive, transparent: true, opacity: .9 }), n); m.frustumCulled = false; sc.add(m); return m; };
    const N_S = 140, N_D = 90; const surf: Record<string, THREE.InstancedMesh> = {}; const drain: Record<string, THREE.InstancedMesh> = {};
    ids.forEach((id) => { surf[id] = mk(N_S, '#E6F4FF', .6); drain[id] = mk(N_D, '#38BDF8', .9); });
    const treated = mk(90, '#2DD4BF'), bypassP = mk(90, '#A16207', .25);
    const seeds = Array.from({ length: 200 }, () => [Math.random(), Math.random(), Math.random()]);
    const tmp = new THREE.Object3D();
    // rain + splashes
    const RN = 2600; const rainPos = new Float32Array(RN * 6); for (let i = 0; i < RN; i++) { const x = -40 + Math.random() * 80, z = -26 + Math.random() * 50, y = Math.random() * 30; rainPos.set([x, y, z, x + .05, y + .7, z], i * 6); }
    const rainG = new THREE.BufferGeometry(); rainG.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
    const rain = new THREE.LineSegments(rainG, new THREE.LineBasicMaterial({ color: '#DCE6EE', transparent: true, opacity: .45 })); sc.add(rain);
    const SN = 60; const splash = new THREE.InstancedMesh(new THREE.RingGeometry(.05, .12, 16), new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: .55, side: THREE.DoubleSide }), SN); splash.frustumCulled = false; sc.add(splash);
    const sp = Array.from({ length: SN }, () => ({ id: ids[0], x: 0, z: 0, t: Math.random() }));

    // labels
    const tags: Record<string, HTMLDivElement> = {}; ids.forEach((id) => { const d = document.createElement('button'); d.className = 'sim3-tag'; d.onclick = () => P.current.onSelect(id); tagsEl.current!.appendChild(d); tags[id] = d as unknown as HTMLDivElement; });
    // picking
    const ray = new THREE.Raycaster(); const ptr = new THREE.Vector2(); let down = 0;
    r.domElement.addEventListener('pointerdown', () => { down = performance.now(); });
    r.domElement.addEventListener('pointerup', (e) => { if (performance.now() - down > 250) return; const b = r.domElement.getBoundingClientRect(); ptr.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
      ray.setFromCamera(ptr, cam); const hit = ray.intersectObjects([...streetMeshes, ...Object.values(waters)])[0]; const id = hit && (hit.object.userData.id || ids.find((k) => waters[k] === hit.object)); if (id) P.current.onSelect(id as StreetId); });

    let lastStreets = ''; let raf = 0; const clock = new THREE.Clock(); const pv = new THREE.Vector3();
    const loop = () => { const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime; const { frame, streets, selected, raining, labels } = P.current;
      const key = streets.map((s) => s.id + s.blocked).join(); if (key !== lastStreets) { lastStreets = key; debrisFor(streets); }
      rTex.offset.x -= dt * .03; rNorm.offset.x -= dt * .05; rNorm.offset.y += dt * .01;
      ids.forEach((id, si) => { const g = GEO[id]; const f = frame?.streets[id]; const depth = f?.depth || 0; const st = streets.find((s) => s.id === id)!; const wm = waters[id];
        const target = depth > .02 ? DEPTH_Y(depth) : 0; wm.userData.level += (target - wm.userData.level) * Math.min(1, dt * 2.5);
        const lv = wm.userData.level; wm.visible = lv > .01; wm.scale.y = Math.max(.001, lv); wm.position.y = .14 + lv / 2;
        const mat = wm.material as THREE.MeshPhysicalMaterial; mat.color.set(depth >= 2 ? '#2F5F8F' : '#5B93BA'); (mat.normalMap as THREE.Texture).offset.x += dt * (g.inlet[0] > g.x + g.w / 2 ? -1 : 1) * (.08 + (f?.drained || 0) / 6000);
        mat.emissive.set(selected === id ? '#1E3A5F' : '#000000');
        // surface flow toward the inlet
        const drained = f?.drained || 0, runoff = f?.runoff || 0, ponded = f?.ponded || 0; const active = Math.round(Math.min(N_S, (runoff / 1000) * N_S * (frame ? 1 : 0)));
        const blockedBackup = st.blocked > 0 && ponded > 0; const speed = 1.5 + drained / 220; const sy = .2 + lv;
        const x0 = X(g.x) + .4, x1 = X(g.x + g.w) - .4, ix = X(g.inlet[0]), iz = Z(g.inlet[1]), zc = Z(g.y + g.h / 2), half = g.h / 20 - .5;
        for (let i = 0; i < N_S; i++) { const sd = seeds[i % 200]; if (i >= active) { tmp.scale.setScalar(0); } else {
            const span = Math.abs(ix - (ix > (x0 + x1) / 2 ? x0 : x1)); let u = ((sd[0] * span + t * speed) % span) / span; const from = ix > (x0 + x1) / 2 ? x0 : x1;
            if (blockedBackup && u > .82 && i % 3 !== 0) { const a = t * (2 + sd[1] * 2) + sd[0] * 6.28, rr = .5 + sd[2] * (1 + Math.min(1.5, ponded / 2500)); tmp.position.set(ix + Math.cos(a) * rr, sy, iz + Math.sin(a) * rr * .8); }
            else { const x = from + (ix - from) * u; const conv = Math.pow(u, 3); tmp.position.set(x, sy, zc + (sd[1] - .5) * 2 * half * (1 - conv) + (iz - zc) * conv); }
            tmp.scale.setScalar(.7 + sd[2] * .6); }
          tmp.updateMatrix(); surf[id].setMatrixAt(i, tmp.matrix); }
        surf[id].instanceMatrix.needsUpdate = true;
        // drain line flow
        const p = paths[id]; const dn = Math.round(Math.min(N_D, drained / 12)); const dsp = .05 + drained / 9000;
        for (let i = 0; i < N_D; i++) { if (i >= dn) tmp.scale.setScalar(0); else { const u = (seeds[i][1] + t * dsp) % 1; p.getPointAt(u, pv); tmp.position.copy(pv).add(new THREE.Vector3(0, .05 + Math.sin(i + t * 4) * .05, 0)); tmp.scale.setScalar(1.2); } tmp.updateMatrix(); drain[id].setMatrixAt(i, tmp.matrix); }
        drain[id].instanceMatrix.needsUpdate = true;
        const tg = tags[id]; pv.set(X(g.x + g.w * .18), 1.6 + lv, Z(g.y + g.h / 2)).project(cam); tg.style.transform = `translate(-50%,-100%) translate(${(pv.x * .5 + .5) * el.clientWidth}px,${(-pv.y * .5 + .5) * el.clientHeight}px)`;
        tg.textContent = labels[id] + (frame ? ` · ${depth.toFixed(1)} cm` : ''); tg.className = `sim3-tag ${depth >= 2 ? 'bad' : ''} ${selected === id ? 'sel' : ''}`; void si; });
      // split at junction
      const div = frame?.diverted || 0, byp = frame?.bypass || 0;
      const fill = (m: THREE.InstancedMesh, n: number, curve: THREE.Curve<THREE.Vector3>, sp: number) => { for (let i = 0; i < 90; i++) { if (i >= n) tmp.scale.setScalar(0); else { curve.getPointAt((seeds[i + 50][0] + t * sp) % 1, pv); tmp.position.copy(pv).add(new THREE.Vector3(0, .08, 0)); tmp.scale.setScalar(1.3); } tmp.updateMatrix(); m.setMatrixAt(i, tmp.matrix); } m.instanceMatrix.needsUpdate = true; };
      fill(treated, Math.round(Math.min(90, div / 25)), toPlant, .15 + div / 12000); fill(bypassP, Math.round(Math.min(90, byp / 10)), nala, .12 + byp / 6000);
      const ps = byp > 0 ? 1.2 + Math.min(5, (frame?.cumBypass || 0) / 900) : Math.max(.01, plume.scale.x * .98); plume.scale.setScalar(plume.scale.x + (ps - plume.scale.x) * dt * 1.5);
      // rain
      rain.visible = raining && !!frame; if (rain.visible) { const a = rainG.attributes.position as THREE.BufferAttribute; const arr = a.array as Float32Array; const fall = dt * 28;
        for (let i = 0; i < RN; i++) { const o = i * 6; arr[o + 1] -= fall; arr[o + 4] -= fall; if (arr[o + 1] < 0) { arr[o + 1] += 30; arr[o + 4] += 30; } } a.needsUpdate = true; }
      for (let i = 0; i < SN; i++) { const s = sp[i]; s.t += dt * 1.6; if (s.t > 1) { s.t = 0; const id = ids[i % 3]; const g = GEO[id]; s.id = id; s.x = X(g.x + Math.random() * g.w); s.z = Z(g.y + Math.random() * g.h); }
        const lv = waters[s.id].userData.level; if (!rain.visible || lv < .02) tmp.scale.setScalar(0); else { tmp.position.set(s.x, .15 + lv + .01, s.z); tmp.rotation.set(-Math.PI / 2, 0, 0); tmp.scale.setScalar(1 + s.t * 5); }
        tmp.updateMatrix(); splash.setMatrixAt(i, tmp.matrix); tmp.rotation.set(0, 0, 0); }
      splash.instanceMatrix.needsUpdate = true;
      ctl.update(); r.render(sc, cam); raf = requestAnimationFrame(loop); };
    loop();
    const onR = () => { const w = el.clientWidth, h = el.clientHeight; r.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); }; addEventListener('resize', onR);
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', onR); ctl.dispose(); pm.dispose(); sc.traverse((o) => { (o as THREE.Mesh).geometry?.dispose(); }); r.dispose(); el.removeChild(r.domElement); if (tagsEl.current) tagsEl.current.innerHTML = ''; };
  }, []);
  return <div className="sim3" ref={host}><div className="sim3-tags" ref={tagsEl} /></div>;
}
