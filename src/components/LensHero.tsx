// "Rain on the drone lens": the drone video is drawn with WebGL, and water drops on the lens refract it
// (each drop shows a small, flipped, sharper view of the scene behind it, with a dark rim and a highlight),
// while the rest of the lens is slightly fogged. Drops sit, grow, then slide down and leave little droplets
// behind. A real rain clip is screen-blended on top for the falling rain.
// Our own shader (technique inspired by refraction-through-raindrop demos). Falls back to the plain video
// + canvas rain on phones with little memory, no WebGL, Save-Data or reduced motion.
import { useEffect, useRef, useState } from 'react';
import type { DroneClip } from './DroneHero';
import { DroneVideo } from './DroneHero';
import { HeroRain } from './HeroRain';
import { reduced } from '../lib/motion';

/** Pexels video 36344044 "Heavy Rain Falling on Black Background" by Zaheer Ahmad (seamless loop for overlays). */
export const RAIN_OVERLAY = {
  src: 'https://videos.pexels.com/video-files/36344044/15415144_960_540_60fps.mp4',
  credit: { text: 'Rain: Zaheer Ahmad / Pexels', href: 'https://www.pexels.com/video/heavy-rain-falling-on-black-background-36344044/' },
};

const VS = `attribute vec2 p; varying vec2 v; void main(){ v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
const FS = `precision mediump float;
uniform sampler2D uVid; uniform sampler2D uDrops; uniform vec2 uRes; uniform float uAsp; varying vec2 v;
vec2 cover(vec2 uv){ float sa = uRes.x / uRes.y; vec2 s = sa > uAsp ? vec2(1., uAsp / sa) : vec2(sa / uAsp, 1.); return clamp((uv - .5) * s + .5, 0.001, .999); }
void main(){
  vec2 uv = cover(v); vec2 px = 3. / uRes;
  vec3 c = texture2D(uVid, uv).rgb * .4 + (texture2D(uVid, uv + vec2(px.x, 0.)).rgb + texture2D(uVid, uv - vec2(px.x, 0.)).rgb + texture2D(uVid, uv + vec2(0., px.y)).rgb + texture2D(uVid, uv - vec2(0., px.y)).rgb) * .15;
  c *= vec3(1.04, 1.0, .94); // slight warm grade, no haze
  vec4 d = texture2D(uDrops, v);
  if (d.a > .02) {
    vec2 n = (d.rg - .5) * 2.;
    vec3 r = texture2D(uVid, cover(v - n * .13 * d.b - (v - .5) * .02)).rgb;
    r *= mix(.4, 1.12, smoothstep(.0, .55, d.b));                      // darker rim
    r += pow(max(0., dot(normalize(n + 1e-4), vec2(-.55, .7))), 8.) * d.b * .9; // highlight
    c = mix(c, r, smoothstep(.02, .45, d.a));
  }
  gl_FragColor = vec4(c, 1.);
}`;

type Drop = { x: number; y: number; r: number; v: number; last: number };
function sprite() {
  const s = 64, c = document.createElement('canvas'); c.width = c.height = s; const x = c.getContext('2d')!; const im = x.createImageData(s, s);
  for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) {
    const nx = (i + .5) / s * 2 - 1, ny = ((j + .5) / s * 2 - 1) * 1.08; const r2 = nx * nx + ny * ny; const k = (j * s + i) * 4;
    if (r2 >= 1) { im.data[k + 3] = 0; continue; }
    im.data[k] = (nx * .5 + .5) * 255; im.data[k + 1] = (-ny * .5 + .5) * 255; im.data[k + 2] = Math.sqrt(1 - r2) * 255; im.data[k + 3] = Math.min(1, (1 - r2) * 6) * 255;
  }
  x.putImageData(im, 0, 0); return c;
}

export const lensSupported = () => {
  if (typeof window === 'undefined' || reduced()) return false;
  const n = navigator as any; if (n.connection?.saveData || /(^|-)2g|3g/.test(n.connection?.effectiveType || '')) return false;
  if ((n.deviceMemory && n.deviceMemory < 4) || (n.hardwareConcurrency && n.hardwareConcurrency < 4)) return false;
  try { return Boolean(document.createElement('canvas').getContext('webgl')); } catch { return false; }
};

export default function LensHero({ clip }: { clip: DroneClip }) {
  const [ok, setOk] = useState(() => lensSupported()); const cv = useRef<HTMLCanvasElement>(null); const vid = useRef<HTMLVideoElement>(null);
  const flash = useRef<HTMLDivElement>(null); const [ready, setReady] = useState(false);
  const small = typeof innerWidth !== 'undefined' && innerWidth < 760;
  const src = clip.sources[small || innerWidth < 1300 ? 0 : clip.sources.length - 1].src;

  useEffect(() => {
    if (!ok) return; const c = cv.current!, video = vid.current!;
    const gl0 = c.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false }); if (!gl0) { setOk(false); return; } const gl: WebGLRenderingContext = gl0;
    const sh = (t: number, s: string) => { const o = gl.createShader(t)!; gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const pr = gl.createProgram()!; gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { setOk(false); return; }
    gl.useProgram(pr); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const tex = (unit: number) => { const t = gl.createTexture()!; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
      [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach((k) => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); return t; };
    const tVid = tex(0), tDrop = tex(1); gl.uniform1i(gl.getUniformLocation(pr, 'uVid'), 0); gl.uniform1i(gl.getUniformLocation(pr, 'uDrops'), 1);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    const uRes = gl.getUniformLocation(pr, 'uRes'), uAsp = gl.getUniformLocation(pr, 'uAsp');
    // drop map (half resolution)
    const dm = document.createElement('canvas'); const dx = dm.getContext('2d')!; const spr = sprite();
    let W = 0, H = 0; const scale = 0.5;
    const size = () => { const d = Math.min(devicePixelRatio || 1, small ? 1 : 1.25); W = c.clientWidth; H = c.clientHeight; c.width = W * d; c.height = H * d; gl.viewport(0, 0, c.width, c.height); dm.width = W * scale; dm.height = H * scale; };
    size(); const ro = new ResizeObserver(size); ro.observe(c);
    const drops: Drop[] = []; const tiny: { x: number; y: number; r: number; life: number }[] = [];
    const maxBig = small ? 12 : 26, maxTiny = small ? 120 : 260;
    for (let i = 0; i < maxTiny; i++) tiny.push({ x: Math.random(), y: Math.random(), r: 1.6 + Math.random() * 3.4, life: 1 });
    let raf = 0, vis = true, t0 = performance.now(), nextFlash = t0 + 6000;
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) { video.play().catch(() => {}); if (!raf) raf = requestAnimationFrame(tick); } else video.pause(); }); io.observe(c);
    function tick(now: number) {
      raf = 0; if (!vis) return; const dt = Math.min(50, now - t0) / 16.7; t0 = now;
      // simulate
      if (drops.length < maxBig && Math.random() < 0.08 * dt) drops.push({ x: Math.random() * W, y: Math.random() * H * 0.85, r: 7 + Math.random() * 9, v: 0, last: 0 });
      for (let i = drops.length - 1; i >= 0; i--) { const d = drops[i];
        if (d.v === 0) { d.r = Math.min(d.r + 0.02 * dt, 24); if (d.r > 13 && Math.random() < 0.006 * dt) d.v = 0.8; }
        else { d.v = Math.min(d.v + 0.12 * dt, 4 + d.r * 0.25); d.y += d.v * dt; d.x += Math.sin(d.y * 0.05) * 0.3; d.r -= 0.004 * dt;
          if (d.y - d.last > d.r * 1.6) { d.last = d.y; tiny.push({ x: (d.x + (Math.random() - .5) * 3) / W, y: (d.y - d.r) / H, r: d.r * (0.2 + Math.random() * 0.25), life: 1 }); }
          for (let j = tiny.length - 1; j >= 0; j--) { const s = tiny[j]; if (Math.abs(s.x * W - d.x) < d.r && Math.abs(s.y * H - d.y) < d.r) tiny.splice(j, 1); } }
        if (d.y - d.r > H) drops.splice(i, 1); }
      if (tiny.length < maxTiny && Math.random() < 0.5 * dt) tiny.push({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.6, life: 1 });
      while (tiny.length > maxTiny * 1.4) tiny.shift();
      // draw drop map
      dx.clearRect(0, 0, dm.width, dm.height);
      for (const s of tiny) { const r = s.r * scale; dx.drawImage(spr, s.x * dm.width - r, s.y * dm.height - r, r * 2, r * 2); }
      for (const d of drops) { const r = d.r * scale; const st = d.v ? 1 + Math.min(0.35, d.v * 0.05) : 1; dx.drawImage(spr, d.x * scale - r, d.y * scale - r * st, r * 2, r * 2 * st); }
      // upload + draw
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tDrop); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, dm);
      if (video.readyState >= 2) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tVid); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video);
        gl.uniform2f(uRes, c.width, c.height); gl.uniform1f(uAsp, (video.videoWidth || 16) / (video.videoHeight || 9)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      if (now > nextFlash && flash.current) { flash.current.classList.remove('go'); void flash.current.offsetWidth; flash.current.classList.add('go'); nextFlash = now + 10000 + Math.random() * 9000; }
      raf = requestAnimationFrame(tick);
    }
    video.play().catch(() => {}); raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, [ok]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!ok) return <><DroneVideo clip={clip} /><HeroRain /></>;
  return <div className={`lens ${ready ? 'ready' : ''}`} role="img" aria-label={clip.alt}>
    <img className="lens-poster" src={clip.poster} alt="" />
    <video ref={vid} src={src} crossOrigin="anonymous" muted loop playsInline autoPlay preload="auto" aria-hidden="true" tabIndex={-1} className="lens-src"
      onPlaying={() => setReady(true)} onError={() => setOk(false)} />
    <canvas ref={cv} className="lens-gl" aria-hidden="true" />
    <video className="lens-rain" src={RAIN_OVERLAY.src} muted loop playsInline autoPlay preload="auto" aria-hidden="true" tabIndex={-1} />
    <div ref={flash} className="lightning" aria-hidden="true" />
    <span className="lens-credits"><a href={clip.credit.href} target="_blank" rel="noreferrer">{clip.credit.text}</a> · <a href={RAIN_OVERLAY.credit.href} target="_blank" rel="noreferrer">{RAIN_OVERLAY.credit.text}</a></span>
  </div>;
}
