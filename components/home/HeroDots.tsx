"use client";
import { useEffect, useRef, type RefObject } from "react";
import { LITE } from "@/lib/motion";
import { takeTurns } from "@/lib/turns";

/**
 * One set of 6,631 dots that rearranges itself into a picture for each project:
 * 0 a thali (Dawat), 1 a rip current (RipWatch), 2 the real SENSEX closes (Stock AI Analyst).
 * Phones draw 2,200 of them, a little larger, so the pictures stay the same.
 * It sits behind the letters and the portrait, and never reaches the words.
 */
const vertex = /* glsl */ `
uniform float uTime, uMix, uDpr; uniform int uFrom, uTo;
uniform vec2 uSize, uMouse; uniform vec3 uThali; uniform vec4 uSea; uniform vec4 uMarket; uniform vec4 uCalm;
attribute vec2 aMarket; attribute vec3 aSea; attribute vec2 aThali; attribute vec3 aTone; attribute float aSeed;
varying vec3 vColor; varying float vAlpha;
const vec3 WINE = vec3(.212,.051,.141), FIRE = vec3(.957,.318,.118);

void scene(int s, out vec2 p, out vec3 c, out float a, out float z) {
  z = 1.;
  if (s == 0) {                                  // thali: xy = centre, z = radius
    float t = aThali.y + uTime * .05;
    p = uThali.xy + vec2(cos(t), sin(t)) * aThali.x * uThali.z;
    c = aTone.x > .5 && aTone.x < 1.5 ? WINE : FIRE;
    a = 1.; z = aTone.x > .5 ? 1.15 : 1.;
  } else if (s == 1) {                           // sea: x = horizon, y = shore, z = channel x, w = channel half width
    float rip = aSea.z, v = fract(aSea.y + (rip > .5 ? -uTime * .07 : uTime * .012));
    float y = mix(uSea.x, uSea.y, pow(v, 1.55));
    float cx = uSea.z + (1. - v) * uSize.x * .035 + sin(v * 5.) * 10., half_ = uSea.w * (.3 + .7 * v);
    if (rip > .5) {
      p = vec2(cx + (aSea.x - .5) * 1.5 * half_ * (1. + smoothstep(.3, 0., v) * 1.6), y);
      c = FIRE; a = 1.; z = .85 + v * .8;
    } else {
      float x = uSize.x * .5 + (aSea.x - .5) * uSize.x * (1.06 + v * .5);
      float w = sin(aSea.x * 34. + aSea.y * 90. + uTime * .9) + .6 * sin(aSea.x * 71. - uTime * .7 + aSea.y * 40.);
      p = vec2(x, y + w * (2. + 8. * v)); c = WINE;
      a = smoothstep(half_ * .85, half_ * 1.35, abs(x - cx)) * .8; z = .6 + v * .7;
    }
    a *= smoothstep(0., .08, v) * smoothstep(1., .93, v);
  } else {                                       // market: x = left, y = right, z = floor, w = top
    p = vec2(mix(uMarket.x, uMarket.y, aMarket.x), mix(uMarket.z, uMarket.w, aMarket.y));
    c = FIRE; a = 1.; z = 1.1;
  }
}
void main() {
  vec2 p0, p1; vec3 c0, c1; float a0, a1, z0, z1;
  scene(uFrom, p0, c0, a0, z0); scene(uTo, p1, c1, a1, z1);
  float k = clamp(uMix * 1.6 - aSeed * .6, 0., 1.); k = k * k * (3. - 2. * k);
  vec2 p = mix(p0, p1, k); p += vec2(sin(aSeed * 40.), cos(aSeed * 57.)) * sin(k * 3.1416) * 90.;
  vec2 d = p - uMouse; float m = length(d); p += d / max(m, 1.) * smoothstep(95., 0., m) * 34.;
  vec2 q = max(max(uCalm.xy - p, p - uCalm.zw), 0.);   // keep the words clear
  vColor = mix(c0, c1, k); vAlpha = mix(a0, a1, k) * smoothstep(0., 26., length(q));
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 0., 1.);
  gl_PointSize = 3. * mix(z0, z1, k) * uDpr;
}`;
const fragment = /* glsl */ `
varying vec3 vColor; varying float vAlpha;
void main() { float r = length(gl_PointCoord - .5); gl_FragColor = vec4(vColor, vAlpha * smoothstep(.5, .36, r)); }`;

type Box = { x: number; y: number; w: number; h: number };
const box = (el: HTMLElement, root: HTMLElement): Box => { // layout box, ignoring the transforms the scroll scene applies
  let x = 0, y = 0;
  for (let n: HTMLElement | null = el; n && n !== root; n = n.offsetParent as HTMLElement | null) { x += n.offsetLeft; y += n.offsetTop; }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
};

export default function HeroDots({ scene, control }: { scene: number; control: RefObject<{ rest: (on: boolean) => void }> }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const api = useRef({ show: (_: number) => {}, run: () => {} });
  const want = useRef(scene), hold = useRef(false);

  useEffect(() => { want.current = scene; api.current.show(scene); }, [scene]);
  useEffect(() => { control.current.rest = (on) => { hold.current = on; api.current.run(); }; }, [control]);

  useEffect(() => {
    const el = canvas.current!, hero = el.closest<HTMLElement>(".hero")!;
    const me = hero.querySelector<HTMLElement>(".me")!, name = hero.querySelector<HTMLElement>(".letters")!, copy = hero.querySelector<HTMLElement>(".hero-copy")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let stop = () => {}, gone = false;

    const start = async () => {
      const [T, { default: sensex }] = await Promise.all([import("three"), import("@/lib/sensex.json")]);
      if (gone) return;
      let gl: import("three").WebGLRenderer;
      try { gl = new T.WebGLRenderer({ canvas: el, alpha: true, antialias: false, powerPreference: "low-power" }); } catch { return; }

      const c = sensex.closes, days = c.length, hi = Math.max(...c), lite = matchMedia(LITE).matches, n = lite ? 2200 : days, currents = Math.round((620 * n) / days);
      let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646; // same picture on every visit
      const market = new Float32Array(n * 2), sea = new Float32Array(n * 3), thali = new Float32Array(n * 2), tone = new Float32Array(n * 3), s = new Float32Array(n);
      const total = sensex.gaps.reduce((a, b) => a + b, 0); let day = 0;
      const dates = sensex.gaps.map((g) => (day += g) / total);
      for (let i = 0; i < n; i++) {
        const d = lite ? Math.round((i * (days - 1)) / (n - 1)) : i;
        market.set([dates[d], c[d] / hi], i * 2);
        s[i] = rnd();
        const row = Math.floor(rnd() * 24);
        sea.set(i < currents ? [rnd(), rnd(), 1] : [rnd(), (row + 0.5) / 24, 0], i * 3);
        // Thali: a double rim, then eight small bowls of food around it.
        let r: number, a: number, food = 0;
        if (i % 10 < 3) { r = [1, 0.955][i % 2] + (rnd() - 0.5) * 0.006; a = (lite ? i / n : rnd()) * Math.PI * 2; }
        else {
          const bowl = i % 8, ba = (bowl / 8) * Math.PI * 2, edge = rnd() < 0.36;
          const br = edge ? 0.158 : 0.135 * Math.sqrt(rnd()), t = rnd() * Math.PI * 2;
          const x = Math.cos(ba) * 0.755 + Math.cos(t) * br, y = Math.sin(ba) * 0.755 + Math.sin(t) * br;
          r = Math.hypot(x, y); a = Math.atan2(y, x); food = edge ? 0 : [1, 2, 1, 2][bowl % 4];
        }
        thali.set([r, a], i * 2);
        tone.set([food, 0, 0], i * 3);
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute("position", new T.BufferAttribute(new Float32Array(n * 3), 3));
      geo.setAttribute("aMarket", new T.BufferAttribute(market, 2)); geo.setAttribute("aSea", new T.BufferAttribute(sea, 3));
      geo.setAttribute("aThali", new T.BufferAttribute(thali, 2)); geo.setAttribute("aTone", new T.BufferAttribute(tone, 3)); geo.setAttribute("aSeed", new T.BufferAttribute(s, 1));
      const u = {
        uTime: { value: 0 }, uMix: { value: 1 }, uDpr: { value: 1 }, uFrom: { value: 2 }, uTo: { value: want.current }, uSize: { value: new T.Vector2() }, uCalm: { value: new T.Vector4() },
        uMouse: { value: new T.Vector2(-999, -999) }, uThali: { value: new T.Vector3() }, uSea: { value: new T.Vector4() }, uMarket: { value: new T.Vector4() },
      };
      if (u.uFrom.value === u.uTo.value) u.uFrom.value = 0;
      const mat = new T.ShaderMaterial({ uniforms: u, vertexShader: vertex, fragmentShader: fragment, transparent: true, depthTest: false, depthWrite: false });
      const points = new T.Points(geo, mat); points.frustumCulled = false;
      const world = new T.Scene(); world.add(points);
      const cam = new T.OrthographicCamera(0, 1, 0, 1, -1, 1);
      const draw = () => gl.render(world, cam);

      const fit = () => {
        const W = hero.offsetWidth, H = hero.offsetHeight, p = box(me, hero), t = box(name, hero), k = box(copy, hero), wide = k.x > W * 0.3;
        const dpr = Math.min(devicePixelRatio || 1, lite ? 1 : wide ? 2 : 1.5);
        gl.setPixelRatio(dpr); gl.setSize(W, H, false);
        cam.right = W; cam.bottom = H; cam.updateProjectionMatrix();
        u.uDpr.value = dpr * (wide ? Math.max(1, W / 1440) : lite ? 1.05 : 0.8); u.uSize.value.set(W, H);
        const face = p.x + p.w * 0.552, roof = 70, cap = t.h * 0.86; // roof: just under the navigation
        // The biggest complete ring around the portrait that clears the navigation, the screen edges and the words.
        const edge = wide ? 24 : 12, clear = (cx: number, cy: number) => Math.hypot(Math.max(k.x - cx, 0, cx - k.x - k.w), Math.max(k.y - cy, 0, cy - k.y - k.h)) - edge;
        const fits = (y: number) => Math.min(y - roof, H - y - 8, face - edge, W - face - edge, clear(face, y), wide ? W * 0.3 : W);
        const ys = Array.from({ length: Math.floor(H / 4) }, (_, i) => i * 4), R = Math.max(...ys.map(fits)), aim = p.y + p.h * 0.33;
        const cy = ys.filter((y) => fits(y) >= R - 2).sort((a, b) => Math.abs(a - aim) - Math.abs(b - aim))[0]; // of the spots it fits, the one nearest his chest
        u.uThali.value.set(face, cy, R);
        if (wide) {
          u.uSea.value.set(roof + 26, k.y - 6, W * 0.745, W * 0.05);
          u.uMarket.value.set(-4, W + 4, t.y + cap * 0.5, roof + 22); // the early years start behind the letters, then the climb leaves them
          u.uCalm.value.set(k.x - 10, k.y - 14, W + 60, H + 60);
        } else {
          const under = t.y + t.h;
          u.uSea.value.set(under - 10, k.y - 4, W * 0.13, 24);
          u.uMarket.value.set(-4, W + 4, k.y - p.h * 0.138, under + 8);
          u.uCalm.value.set(-9999, k.y, W + 9999, H + 9999);
        }
        draw();
      };

      let raf = 0, last = 0, seen = false, t0 = -1;
      const tick = (t: number) => {
        if (lite && t0 < 0 && t - last < 30) { raf = requestAnimationFrame(tick); return; } // phones: the slow drift needs only 30 frames a second
        const dt = Math.min(Math.max(t - last, 0) / 1000, 0.05); last = t; u.uTime.value += dt;
        if (t0 >= 0) { t0 += dt; u.uMix.value = Math.min(1, t0 / 1.9); if (u.uMix.value === 1) t0 = -1; }
        draw(); raf = requestAnimationFrame(tick);
      };
      const run = () => {
        const go = seen && !hold.current && !still;
        if (go && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
        else if (!go && raf) { cancelAnimationFrame(raf); raf = 0; }
      };
      api.current = {
        show: (i) => {
          if (i === u.uTo.value) return;
          u.uFrom.value = u.uTo.value; u.uTo.value = i; u.uMix.value = 0; t0 = 0;
          if (still) { u.uMix.value = 1; t0 = -1; draw(); }
        },
        run,
      };
      const move = (e: PointerEvent) => { if (e.pointerType === "mouse") { const b = el.getBoundingClientRect(), k = b.width / el.offsetWidth; u.uMouse.value.set((e.clientX - b.left) / k, (e.clientY - b.top) / k); } };
      const leave = () => u.uMouse.value.set(-999, -999);
      let turn: ReturnType<typeof takeTurns> | null = null;
      const size = new ResizeObserver(fit);
      size.observe(hero); size.observe(me); size.observe(copy);
      if (!still) { u.uMix.value = 0; t0 = 0; hero.addEventListener("pointermove", move); hero.addEventListener("pointerleave", leave); turn = takeTurns(el, (on) => { seen = on; run(); }); }
      el.dataset.ready = "true";
      stop = () => {
        turn?.leave(); cancelAnimationFrame(raf); size.disconnect();
        hero.removeEventListener("pointermove", move); hero.removeEventListener("pointerleave", leave); geo.dispose(); mat.dispose(); gl.dispose();
      };
    };
    // three.js loads after the page is readable and the intro has cleared.
    let idle = 0;
    const begin = () => { start().catch(() => {}); };
    const wait = setTimeout(() => { if ("requestIdleCallback" in window) idle = requestIdleCallback(begin, { timeout: 1500 }); else begin(); }, document.documentElement.dataset.intro ? 1150 : 150);
    return () => { gone = true; clearTimeout(wait); if (idle) cancelIdleCallback(idle); stop(); };
  }, []);

  return <canvas ref={canvas} className="dots" aria-hidden="true" />;
}
