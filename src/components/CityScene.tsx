// Illustrative 3D model city (three.js, lazy-loaded). Same layout as the schematic map: 3 model streets,
// blocks, a river. Pins: model flood depth per street (reference storm) and citizen-report status.
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export interface CityPin { id: string; x: number; y: number; color: string; height: number; label: string }
export interface CityStreet { x: number; y: number; w: number; h: number; depth: number; name: string }
const W = (x: number) => x / 10 - 40, Z = (y: number) => y / 10 - 23.5;

let flown = false; const saved = { pos: new THREE.Vector3(-40, 38, 45), target: new THREE.Vector3() };
export default function CityScene({ streets, pins, bypass = 0, green = false }: { streets: CityStreet[]; pins: CityPin[]; bypass?: number; green?: boolean }) {
  const host = useRef<HTMLDivElement>(null); const labels = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = host.current!; const w = el.clientWidth, h = el.clientHeight;
    const r = new THREE.WebGLRenderer({ antialias: true }); r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(w, h); r.shadowMap.enabled = true; el.appendChild(r.domElement);
    const sc = new THREE.Scene(); sc.background = new THREE.Color('#F3E7CF'); sc.fog = new THREE.Fog('#F3E7CF', 110, 230);
    const cam = new THREE.PerspectiveCamera(42, w / h, 0.1, 400); cam.position.set(-120, 140, 140);
    const ctl = new OrbitControls(cam, r.domElement); ctl.enableDamping = true; ctl.maxPolarAngle = 1.35; ctl.minDistance = 25; ctl.maxDistance = 120; ctl.target.set(0, 0, 0); ctl.autoRotate = !flown; if (flown) { cam.position.copy(saved.pos); ctl.target.copy(saved.target); } ctl.autoRotateSpeed = 0.6;
    sc.add(new THREE.HemisphereLight('#fff6e0', '#8a7a5a', 1.1)); const sun = new THREE.DirectionalLight('#ffd9a0', 1.6); sun.position.set(-30, 50, 20); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60 }); sc.add(sun);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 90), new THREE.MeshStandardMaterial({ color: '#D9CFB4' })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; sc.add(ground);
    // river (bottom of the map)
    const river = new THREE.Mesh(new THREE.PlaneGeometry(130, 14), new THREE.MeshStandardMaterial({ color: '#4E8FAE', roughness: .2, metalness: .1, transparent: true, opacity: .92 })); river.rotation.x = -Math.PI / 2; river.position.set(0, 0.05, Z(440)); sc.add(river);
    // road grid
    const road = new THREE.MeshStandardMaterial({ color: '#8C877C' });
    for (let i = -4; i <= 4; i++) { const a = new THREE.Mesh(new THREE.BoxGeometry(1.6, .1, 52), road); a.position.set(i * 12, .05, -12); a.receiveShadow = true; sc.add(a); }
    for (const zz of [-20, -8, 4, 14]) { const a = new THREE.Mesh(new THREE.BoxGeometry(110, .1, 1.4), road); a.position.set(0, .05, zz); sc.add(a); }
    // model streets + water
    const waters: THREE.Mesh[] = [];
    streets.forEach((s) => { const m = new THREE.Mesh(new THREE.BoxGeometry(s.w / 10, .2, s.h / 10), new THREE.MeshStandardMaterial({ color: '#77736A' })); m.position.set(W(s.x + s.w / 2), .1, Z(s.y + s.h / 2)); m.receiveShadow = true; sc.add(m);
      if (s.depth > 0.05) { const d = Math.min(1.6, s.depth / 5); const wtr = new THREE.Mesh(new THREE.BoxGeometry(s.w / 10, d, s.h / 10), new THREE.MeshStandardMaterial({ color: s.depth >= 2 ? '#2563EB' : '#7DD3FC', transparent: true, opacity: .7, roughness: .1 }));
        wtr.position.set(W(s.x + s.w / 2), .2 + d / 2, Z(s.y + s.h / 2)); wtr.userData.d = d; sc.add(wtr); waters.push(wtr); } });
    // buildings: deterministic pseudo-random blocks, avoiding streets, roads and river
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const onStreet = (x: number, z: number) => streets.some((s) => x > W(s.x) - 2 && x < W(s.x + s.w) + 2 && z > Z(s.y) - 2 && z < Z(s.y + s.h) + 2);
    const cols = ['#EADBC0', '#E4C9A3', '#F2E6D2', '#D9B98F', '#CFC2A8', '#E8D5B5'];
    for (let gx = -50; gx < 50; gx += 4) for (let gz = -32; gz < 14; gz += 4) {
      const x = gx + 2, z = gz + 2; if (onStreet(x, z) || Math.abs(x % 12) < 2 || [-20, -8, 4, 14].some((q) => Math.abs(z - q) < 1.8) || rnd() < .25) continue;
      const hh = 1.5 + rnd() * rnd() * 11; const b = new THREE.Mesh(new THREE.BoxGeometry(3 - rnd(), hh, 3 - rnd()), new THREE.MeshStandardMaterial({ color: cols[Math.floor(rnd() * cols.length)] }));
      b.position.set(x, hh / 2, z); b.castShadow = true; b.receiveShadow = true; sc.add(b); }
    // trees on the river bank
    for (let i = 0; i < 40; i++) { const t = new THREE.Mesh(new THREE.SphereGeometry(.9 + rnd() * .6, 8, 6), new THREE.MeshStandardMaterial({ color: '#5E8C4A' })); t.position.set(-55 + rnd() * 110, 1.2, Z(395) + rnd() * 3); t.castShadow = true; sc.add(t); }
    // outfall into the river: brown plume sized by untreated bypass, teal pipe to treatment
    const out = new THREE.Mesh(new THREE.CylinderGeometry(.6, .6, 10, 12), new THREE.MeshStandardMaterial({ color: '#6B7280' })); out.rotation.x = Math.PI / 2; out.position.set(W(700), .6, Z(400)); sc.add(out);
    let plume: THREE.Mesh | null = null;
    if (bypass > 0) { plume = new THREE.Mesh(new THREE.CircleGeometry(2 + bypass * 9, 40), new THREE.MeshStandardMaterial({ color: '#8B6B3E', transparent: true, opacity: .75 })); plume.rotation.x = -Math.PI / 2; plume.position.set(W(700), .12, Z(445)); sc.add(plume); }
    const plant = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 1.6, 24), new THREE.MeshStandardMaterial({ color: '#0F766E' })); plant.position.set(W(770), .8, Z(330)); plant.castShadow = true; sc.add(plant);
    if (green) { for (let i = 0; i < 30; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(.8, 2.4, 7), new THREE.MeshStandardMaterial({ color: '#3F7D3A' })); const st = streets[i % streets.length];
        t.position.set(W(st.x) + (i / streets.length % 1 + rnd()) * st.w / 10, 1.4, Z(st.y) - 1.4 - rnd()); t.castShadow = true; sc.add(t); }
      const pond = new THREE.Mesh(new THREE.CircleGeometry(4, 32), new THREE.MeshStandardMaterial({ color: '#3B82F6', transparent: true, opacity: .8 })); pond.rotation.x = -Math.PI / 2; pond.position.set(W(250), .15, Z(200)); sc.add(pond); }
    // pins
    const pinObjs = pins.map((p) => { const g = new THREE.Group(); const mat = new THREE.MeshStandardMaterial({ color: p.color, emissive: p.color, emissiveIntensity: .35 });
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(.15, .15, p.height, 8), mat); stem.position.y = p.height / 2; g.add(stem);
      const head = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), mat); head.position.y = p.height + .8; g.add(head);
      const ring = new THREE.Mesh(new THREE.RingGeometry(1, 1.4, 32), new THREE.MeshBasicMaterial({ color: p.color, transparent: true, opacity: .6, side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.y = .3; g.add(ring);
      g.position.set(W(p.x), 0, Z(p.y)); sc.add(g); return { g, head, ring, p }; });
    const lab = labels.current!; lab.innerHTML = ''; const tags = pins.map((p) => { const d = document.createElement('div'); d.className = 'city-tag'; d.style.borderColor = p.color; d.textContent = p.label; lab.appendChild(d); return d; });
    let raf = 0; const t0 = performance.now(); const v = new THREE.Vector3();
    const loop = () => { const t = (performance.now() - t0) / 1000;
      if (!flown && t < 3) { const k = 1 - Math.pow(1 - t / 3, 3); cam.position.set(-120 + 80 * k, 140 - 102 * k, 140 - 95 * k); }
      waters.forEach((m, i) => { m.scale.y = 0.85 + 0.15 * Math.sin(t * 2 + i); }); if (plume) { const k = 1 + .06 * Math.sin(t * 1.5); plume.scale.set(k, k, k); }
      pinObjs.forEach(({ head, ring }, i) => { head.position.y = pins[i].height + .8 + Math.sin(t * 3 + i) * .3; const s = 1 + ((t * .8 + i * .3) % 1) * 1.5; ring.scale.set(s, s, s); (ring.material as THREE.MeshBasicMaterial).opacity = .6 * (1 - ((t * .8 + i * .3) % 1)); });
      ctl.update(); r.render(sc, cam);
      pinObjs.forEach(({ g, p }, i) => { v.set(g.position.x, p.height + 3, g.position.z).project(cam); const vis = v.z < 1; tags[i].style.transform = `translate(-50%,-100%) translate(${(v.x * .5 + .5) * el.clientWidth}px,${(-v.y * .5 + .5) * el.clientHeight}px)`; tags[i].style.display = vis ? '' : 'none'; });
      if (t >= 3) flown = true; raf = requestAnimationFrame(loop); };
    loop();
    const stop = () => { ctl.autoRotate = false; }; r.domElement.addEventListener('pointerdown', stop);
    const onR = () => { const W2 = el.clientWidth, H2 = el.clientHeight; r.setSize(W2, H2); cam.aspect = W2 / H2; cam.updateProjectionMatrix(); }; addEventListener('resize', onR);
    return () => { saved.pos.copy(cam.position); saved.target.copy(ctl.target); flown = true; cancelAnimationFrame(raf); removeEventListener('resize', onR); ctl.dispose(); r.dispose(); sc.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); }); el.removeChild(r.domElement); };
  }, [streets, pins, bypass, green]);
  return <div className="city3d" ref={host}><div className="city-labels" ref={labels} /></div>;
}
