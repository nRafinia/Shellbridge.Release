/* Hero in "plate" mode: a picture is the backdrop; only the moving light is drawn over it.
   Points and paths come from plate.json in picture coordinates (x, y in 0..1 from the top left, s = how large one unit of light is
   here, as a fraction of the picture height). Use place.html to put the points on a new picture. */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const PN = 64;
const rnd = (seed) => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const BG = [Math.pow(0.0706, 2.2), Math.pow(0.0667, 2.2), Math.pow(0.0588, 2.2)];

/* Catmull-Rom through control points (x, y, s), resampled to PN points */
function sample(pts) {
  const out = [], n = pts.length;
  const P = (i) => pts[Math.max(0, Math.min(n - 1, i))];
  for (let k = 0; k < PN; k++) {
    const f = k / (PN - 1) * (n - 1), i = Math.min(n - 2, Math.floor(f)), t = f - i;
    const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2), r = [];
    for (let j = 0; j < 3; j++) r.push(0.5 * ((2 * b[j]) + (-a[j] + c[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (-a[j] + 3 * b[j] - 3 * c[j] + d[j]) * t * t * t));
    out.push(r);
  }
  return out;
}

const WARP = `
uniform sampler2D tDepth; uniform vec2 uZc, uPar, uOff, uSize, uCanvas; uniform float uZoom, uHasDepth;
vec3 warpP(vec3 p){
  float d = uHasDepth > .5 ? textureLod(tDepth, vec2(p.x, 1. - p.y), 0.).r : .5;
  vec2 q = uZc + (p.xy - uZc) * uZoom;
  q += uPar * (d - .5);
  return vec3(q, p.z * uZoom);
}
vec2 toNdc(vec2 q){ vec2 px = uOff + q * uSize; return vec2(px.x / uCanvas.x * 2. - 1., 1. - px.y / uCanvas.y * 2.); }
`;
const HASH = `float h11(float p){ p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }`;

export function start(o) {
  const D = o.data, lite = !!o.lite, A = D.aspect;
  const renderer = new THREE.WebGLRenderer({ canvas: o.canvas, antialias: false, powerPreference: 'high-performance', alpha: false, stencil: false });
  renderer.setClearColor(new THREE.Color(BG[0], BG[1], BG[2]), 1);
  const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const ctl = { disposed: false, lost: false, avg: 0 };
  const U = { uTime: { value: 0 }, tDepth: { value: null }, uHasDepth: { value: 0 }, uZc: { value: new THREE.Vector2(0.5, 0.5) }, uPar: { value: new THREE.Vector2() }, uOff: { value: new THREE.Vector2() },
    uSize: { value: new THREE.Vector2(1, 1) }, uCanvas: { value: new THREE.Vector2(1, 1) }, tMask: { value: null }, uHasMask: { value: 0 }, uZoom: { value: 1 }, uPtr: { value: new THREE.Vector3() }, uAsp: { value: 1 }, uFade: { value: 1 } };
  const loader = new THREE.TextureLoader();
  const waits = []; // everything the first picture needs; ctl.ready() settles when it is on the graphics card
  const load = (url, cs, cb) => { const w = new Promise((res, rej) => loader.load(url, (t) => { t.colorSpace = cs; t.anisotropy = 4; if (cb) cb(t); renderer.initTexture(t); res(t); }, undefined, rej)); waits.push(w); w.catch(() => {}); return w; };

  /* ----- plate: a grid displaced by the depth picture, so near layers move more than far ones ----- */
  const plateMat = new THREE.ShaderMaterial({ uniforms: Object.assign({ tPlate: { value: null } }, U), depthTest: false, depthWrite: false,
    vertexShader: `${WARP} varying vec2 vUv; void main(){ vUv = uv; vec3 p = warpP(vec3(uv.x, 1. - uv.y, 0.)); gl_Position = vec4(toNdc(p.xy), 0., 1.); }`,
    fragmentShader: `uniform sampler2D tPlate; uniform float uTime; varying vec2 vUv; void main(){ vec3 c = texture2D(tPlate, vUv).rgb; gl_FragColor = vec4(c, 1.); }` });
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 96, 54), plateMat); plate.frustumCulled = false; plate.renderOrder = 0; scene.add(plate);
  const scene2 = new THREE.Scene();
  const fgMat = new THREE.ShaderMaterial({ uniforms: Object.assign({ tPlate: { value: null }, tFg: { value: null } }, U), transparent: true, depthTest: false, depthWrite: false,
    vertexShader: plateMat.vertexShader,
    fragmentShader: `uniform sampler2D tPlate, tFg; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(tPlate, vUv).rgb, texture2D(tFg, vUv).r); }` });
  const fgMesh = new THREE.Mesh(plate.geometry, fgMat); fgMesh.frustumCulled = false; fgMesh.renderOrder = 4; fgMesh.visible = false; scene.add(fgMesh);
  load(o.plate, THREE.SRGBColorSpace, (t) => { plateMat.uniforms.tPlate.value = t; fgMat.uniforms.tPlate.value = t; });
  if (o.fg) load(o.fg, THREE.NoColorSpace, (t) => { fgMat.uniforms.tFg.value = t; fgMesh.visible = true; });
  if (o.depth) load(o.depth, THREE.NoColorSpace, (t) => { U.tDepth.value = t; U.uHasDepth.value = 1; });
  if (o.mask) load(o.mask, THREE.NoColorSpace, (t) => { U.tMask.value = t; U.uHasMask.value = 1; });

  /* ----- paths: deck lanes and one path per machine, in one float texture ----- */
  const paths = [];
  D.deck.forEach((l) => paths.push(sample(l)));
  const deckN = paths.length;
  D.machines.forEach((m) => paths.push(sample([D.hub].concat(m.path || [m.pos]))));
  const ptex = new THREE.DataTexture(new Float32Array(PN * paths.length * 4), PN, paths.length, THREE.RGBAFormat, THREE.FloatType);
  paths.forEach((p, r) => p.forEach((v, k) => { ptex.image.data.set([v[0], v[1], v[2], 0], (r * PN + k) * 4); }));
  ptex.needsUpdate = true; ptex.minFilter = ptex.magFilter = THREE.NearestFilter;

  /* ----- streaks: bright head, long fading tail, on any path ----- */
  const streakMat = new THREE.ShaderMaterial({ uniforms: Object.assign({ tPath: { value: ptex } }, U), transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `${WARP} attribute vec2 corner; attribute vec4 aP; attribute vec4 aK; uniform sampler2D tPath; uniform float uTime, uAsp; uniform vec3 uPtr; varying vec2 vC; varying float vA; varying float vK; varying vec2 vP;
      vec3 pathAt(float row, float t){ float f = clamp(t, 0., 1.) * ${(PN - 1).toFixed(1)}; float i0 = floor(f); float i1 = min(i0 + 1., ${(PN - 1).toFixed(1)}); vec3 a = texelFetch(tPath, ivec2(int(i0), int(row)), 0).xyz; vec3 b = texelFetch(tPath, ivec2(int(i1), int(row)), 0).xyz; return mix(a, b, f - i0); }
      void main(){
        float s = aK.y < 0. ? fract(aP.x + uTime * aP.y) : (uTime - aK.y) * aP.y;
        float head = s, tail = s - aP.z;
        float alive = aK.y < 0. ? 1. : step(0., head) * step(tail, 1.);
        vec3 ph0 = pathAt(aK.w, head), pt0 = pathAt(aK.w, tail); vP = mix(pt0.xy, ph0.xy, corner.x);
        vec3 ph = warpP(ph0), pt = warpP(pt0);
        vec2 nh = toNdc(ph.xy), nt = toNdc(pt.xy);
        vec2 asp = vec2(uAsp, 1.);
        if (uPtr.z > 0.) { vec2 dd = nh - uPtr.xy; float k = uPtr.z * .05 * exp(-dot(dd * asp, dd * asp) * 9.); nh += normalize(dd + 1e-4) * k; dd = nt - uPtr.xy; k = uPtr.z * .05 * exp(-dot(dd * asp, dd * asp) * 9.); nt += normalize(dd + 1e-4) * k; }
        vec2 d = (nh - nt) * asp; float L = length(d);
        vec2 dir = L > 1e-5 ? d / L : vec2(1., 0.);
        vec2 perp = vec2(-dir.y, dir.x) / asp;
        float wpx = aP.w * ph.z * uSize.y / uCanvas.y * 2.;
        vec2 pos = mix(nt, nh, corner.x) + perp * corner.y * wpx;
        float fade = smoothstep(0., .05, head) * (1. - smoothstep(.93, 1., tail)) * alive;
        vA = fade * aK.x; vC = corner; vK = aK.z;
        gl_Position = vec4(pos, 0., 1.);
        if (vA < .002) gl_Position = vec4(2., 2., 2., 1.);
      }`,
    fragmentShader: `uniform sampler2D tMask; uniform float uHasMask; varying vec2 vC; varying float vA; varying float vK; varying vec2 vP; void main(){ float u = vC.x, v = abs(vC.y); float tail = pow(max(u, 0.), 2.6); float core = exp(-v * v * 5.); float hg = smoothstep(.86, 1., u) * exp(-v * v * 2.2);
      vec3 col = mix(vec3(1., .56, .13), vec3(1., .88, .62), hg); col = mix(col, vec3(.55, 1., .42), step(.5, vK) * .8); float a = (tail * .5 + hg * 2.4) * core * vA; if (uHasMask > .5) a *= 1. - .92 * texture2D(tMask, vec2(vP.x, 1. - vP.y)).r; gl_FragColor = vec4(col * a, 1.); }` });
  const mkQuad = () => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('corner', new THREE.BufferAttribute(new Float32Array([0, -1, 0, 1, 1, -1, 1, 1]), 2)); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3)); g.setIndex([0, 1, 2, 2, 1, 3]); return g; };
  const dyn = (g, nm, arr, sz) => { const a = new THREE.InstancedBufferAttribute(arr, sz); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(nm, a); return a; };
  const ambN = lite ? 120 : 300, burN = 150;
  const mkStreaks = (n) => { const g = mkQuad(); const P = new Float32Array(n * 4), K = new Float32Array(n * 4); dyn(g, 'aP', P, 4); dyn(g, 'aK', K, 4); g.instanceCount = n; const m = new THREE.Mesh(g, streakMat); m.frustumCulled = false; m.renderOrder = 2; scene.add(m); return { g, P, K, m }; };
  const amb = mkStreaks(ambN), bur = mkStreaks(burN);
  { const r = rnd(9); const nM = D.machines.length;
    for (let i = 0; i < ambN; i++) {
      const deck = i < ambN * 0.5, row = deck ? Math.floor(r() * (deckN - 1)) : deckN + Math.floor(r() * nM);
      const dir = deck && (row & 1) ? -1 : 1;
      amb.P.set([r(), dir * (deck ? 0.05 + r() * 0.09 : 0.04 + r() * 0.1), deck ? 0.025 + r() * 0.05 : 0.05 + r() * 0.12, (deck ? 1.0 : 0.8) * (0.6 + r() * 0.9)], i * 4);
      amb.K.set([0.5 + r() * 0.9, -1, !deck && r() < 0.07 ? 1 : 0, row], i * 4);
    } }
  for (let i = 0; i < burN; i++) bur.K.set([0, 1e9, 0, 0], i * 4);
  let burI = 0;
  const spawn = (row, n, t0, dur, len, width, bright, kind) => {
    for (let k = 0; k < n; k++) { const i = burI++ % burN; bur.P.set([0, (1 + len) / dur * (0.9 + Math.random() * 0.25), len * (0.6 + Math.random() * 0.8), width * (0.7 + Math.random() * 0.6)], i * 4); bur.K.set([bright, t0 + Math.random() * 0.22, kind || 0, row], i * 4); }
    bur.g.attributes.aP.needsUpdate = true; bur.g.attributes.aK.needsUpdate = true;
  };

  /* ----- sprites: rack lights, dust, glows, rings, rising columns ----- */
  const spN = (D.racks ? D.racks.length : 0) + (lite ? 60 : 160) + 160;
  const sg = mkQuad(), SS = new Float32Array(spN * 4), SC = new Float32Array(spN * 4), ST = new Float32Array(spN * 4);
  dyn(sg, 'aS', SS, 4); dyn(sg, 'aC', SC, 4); dyn(sg, 'aT', ST, 4); sg.instanceCount = spN;
  const spMat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `${WARP} attribute vec2 corner; attribute vec4 aS; attribute vec4 aC; attribute vec4 aT; uniform float uTime; varying vec2 vC; varying vec4 vCol; varying vec4 vS; varying vec4 vT; varying vec2 vP;
      void main(){
        vec2 c = corner * 2. - vec2(1., 0.); // corner.x -> 0..1 starts at -1..1 below
        vec3 base = vec3(aS.xy, aS.z); float kind = aS.w;
        if (abs(kind - 4.) < .5) { base.y = fract(base.y - uTime * .004 * (.4 + aT.y)); base.x += sin(uTime * .3 + aT.y * 40.) * .004; }
        vec3 p = warpP(base); vP = base.xy;
        float size = aT.x * p.z * uSize.y;
        vec2 ndc = toNdc(p.xy);
        vec2 q = vec2(corner.x * 2. - 1., corner.y);
        vec2 off = q * size;
        gl_Position = vec4(ndc + vec2(off.x / uCanvas.x * 2., -off.y / uCanvas.y * 2.), 0., 1.);
        vC = q; vCol = aC; vS = aS; vT = aT;
        if (aC.a < .001) gl_Position = vec4(2., 2., 2., 1.);
      }`,
    fragmentShader: `uniform float uTime; uniform sampler2D tMask; uniform float uHasMask; varying vec2 vC; varying vec4 vCol; varying vec4 vS; varying vec4 vT; varying vec2 vP; ${HASH}
      void main(){
        float k = vS.w; float a = 0.;
        float r = length(vC);
        if (k < .5 || abs(k - 4.) < .5) { a = smoothstep(1., 0., r); a *= a; a *= .55 + .45 * sin(uTime * (.8 + vT.y * 2.5) + vT.y * 40.); }
        else if (k < 1.5) { a = smoothstep(1., 0., r); a *= a; if (vT.z > 0.) { float u = uTime - vT.z; if (u < 0.) discard; a *= smoothstep(0., .3, u) * (1. - smoothstep(1.5, 3.8, u)); } }
        else { float u = uTime - vT.z - vT.w; if (u < 0.) discard; float on = smoothstep(0., .14, u) * (1. - .75 * smoothstep(2.2, 4.4, u)); float flick = .8 + .2 * sin(uTime * 9. + vT.y * 50.); a = smoothstep(1., 0., r); a = (a * a * .9 + smoothstep(1., .2, r) * .5) * on * flick * (1. + 1.6 * exp(-u * 5.)); }
        if (uHasMask > .5) a *= 1. - texture2D(tMask, vec2(vP.x, 1. - vP.y)).r;
        gl_FragColor = vec4(vCol.rgb * a * vCol.a, 1.);
      }` });
  const sprites = new THREE.Mesh(sg, spMat); sprites.frustumCulled = false; sprites.renderOrder = 3; scene.add(sprites);
  let spI = 0;
  const addSprite = (x, y, s, kind, col, size, seed, t0, hh) => { const i = spI++; SS.set([x, y, s, kind], i * 4); SC.set(col, i * 4); ST.set([size, seed, t0 || 0, hh || 0], i * 4); };
  const AMB = [1, 0.7, 0.28, 0.5], GRN = [0.5, 1, 0.4, 0.5];
  { const r = rnd(33); (D.racks || []).forEach((k) => addSprite(k[0], k[1], k[2], 0, r() < 0.08 ? GRN : AMB, 0.0042, k[3] === undefined ? r() : k[3]));
    const dn = lite ? 60 : 160; for (let i = 0; i < dn; i++) addSprite(0.35 + r() * 0.65, r(), 0.4 + r() * 0.8, 4, [1, 0.66, 0.26, 0.10 + r() * 0.14], 0.0026, r());
    (D.glows || []).forEach((g) => addSprite(g[0], g[1], g[2], 1, [1, 0.62, 0.2, g[3] === undefined ? 0.5 : g[3]], g[4] || 0.3, 0)); }
  const fixedN = spI, dynStart = spI; let dynI = 0;
  const addDyn = (x, y, s, kind, col, size, t0, hh) => { const i = dynStart + (dynI++ % (spN - dynStart)); SS.set([x, y, s, kind], i * 4); SC.set(col, i * 4); ST.set([size, 0, t0, hh || 0], i * 4); for (const n of ['aS', 'aC', 'aT']) sg.attributes[n].needsUpdate = true; };
  void fixedN;
  for (const n of ['aS', 'aC', 'aT']) sg.attributes[n].needsUpdate = true;
  for (let i = spI; i < spN; i++) SC.set([0, 0, 0, 0], i * 4);

  /* ----- screens: the real app, mapped on four corners, with rounded glass, glare and a notch for the phone ----- */
  const texCache = {}, vids = [];
  const getTex = (src, clip) => {
    const key = (clip || '') + '|' + src;
    if (texCache[key]) return Promise.resolve(texCache[key]);
    return new Promise((res) => {
      load(src, THREE.NoColorSpace, (t) => {
        t.anisotropy = 8;
        if (clip && !still) {
          const v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto'; v.src = clip; v.crossOrigin = 'anonymous';
          const vt = new THREE.VideoTexture(v); vt.colorSpace = THREE.NoColorSpace; vt.generateMipmaps = true; vt.minFilter = THREE.LinearMipmapLinearFilter; vt.anisotropy = 8; vt.userData.video = v; vids.push(v);
          texCache[key] = t; res(t);
          // The frame goes to the graphics card before the swap: a video texture without one is black for an instant.
          const swap = () => {
            if (ctl.disposed || texCache[key] === vt) return;
            vt.needsUpdate = true; renderer.initTexture(vt);
            texCache[key] = vt;
            for (const m of [screenMesh, phoneMesh]) if (m) for (const k of ['tScr', 'tScr2']) if (m.material.uniforms[k].value === t) m.material.uniforms[k].value = vt;
          };
          v.addEventListener('loadeddata', () => {
            if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(swap); else v.addEventListener('timeupdate', swap, { once: true });
            if (!still) v.play().catch(() => {});
          }, { once: true });
          v.load();
        } else { texCache[key] = t; res(t); }
      });
    });
  };
  let still = !!o.still;
  const mkScreen = (q, aspect, notch, crop) => {
    if (!q) return null;
    const P = q.map((p) => [p[0], p[1], 0]);
    const ix = (() => { const [a, b, c, d] = P; const x1 = a[0], y1 = a[1], x2 = c[0], y2 = c[1], x3 = b[0], y3 = b[1], x4 = d[0], y4 = d[1]; const den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4); const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / den; return [x1 + t * (x2 - x1), y1 + t * (y2 - y1)]; })();
    const dist = P.map((p) => Math.hypot(p[0] - ix[0], p[1] - ix[1]));
    const qv = P.map((_, i) => (dist[i] + dist[(i + 2) % 4]) / dist[(i + 2) % 4]);
    const uvs = [[0, 1], [1, 1], [1, 0], [0, 0]];
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P.flatMap((p) => [p[0], p[1], 0.9])), 3));
    g.setAttribute('uvq', new THREE.BufferAttribute(new Float32Array(P.flatMap((p, i) => [uvs[i][0] * qv[i], uvs[i][1] * qv[i], qv[i]])), 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    const m = new THREE.ShaderMaterial({ uniforms: Object.assign({ tScr: { value: null }, tScr2: { value: null }, uMix: { value: 0 }, uBright: { value: 1 }, uScrAsp: { value: aspect }, uCrop: { value: crop || 1 }, uRad: { value: D.device.radius || 0.012 }, uNotch: { value: notch ? 1 : 0 } }, U), transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: `${WARP} attribute vec3 uvq; varying vec3 vUvq; void main(){ vUvq = uvq; vec3 p = warpP(position); gl_Position = vec4(toNdc(p.xy), 0., 1.); }`,
      fragmentShader: `uniform sampler2D tScr, tScr2; uniform float uCrop; uniform float uMix, uBright, uScrAsp, uRad, uNotch, uTime; varying vec3 vUvq;
        void main(){
          vec2 uv = vUvq.xy / vUvq.z; vec2 qq = (uv - .5) * vec2(uScrAsp, 1.); vec2 hs = vec2(uScrAsp, 1.) * .5 - uRad * 2.4;
          float d = length(max(abs(qq) - hs, 0.)) - uRad * 2.4; float al = 1. - smoothstep(-.0012, .0008, d);
          vec2 tuv = vec2(uv.x, 1. - (1. - uv.y) * uCrop); vec3 c = mix(texture2D(tScr, tuv).rgb, texture2D(tScr2, tuv).rgb, uMix);
          if (uNotch > .5) { vec2 nq = vec2(abs(uv.x - .5) * uScrAsp, 1. - uv.y); float nd = length(max(vec2(nq.x - .09, nq.y - .034) + vec2(.02), 0.)) - .02; c = mix(c, vec3(0.), 1. - smoothstep(0., .004, nd)); }
          c += vec3(1., .94, .84) * .035 * smoothstep(.55, 1., uv.x * .5 + (1. - uv.y) * .5);
          gl_FragColor = vec4(c * uBright, al); }` });
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 1; scene2.add(mesh);
    return mesh;
  };
  const screenMesh = mkScreen(D.device && D.device.screen, 1.6, false);
  const phoneMesh = mkScreen(D.device && D.device.phone, 0.5, true, 0.93);
  let curScr = -1;
  const showScreen = (i) => {
    if (!screenMesh || i === curScr) return; curScr = i;
    const sc = D.machines[i].screen; if (!sc) return;
    getTex(sc[0], sc[1]).then((t) => {
      if (curScr !== i) return; const u = screenMesh.material.uniforms;
      if (!u.tScr.value) { u.tScr.value = t; u.uMix.value = 0; } else { u.tScr2.value = t; ctl.mixT = time; ctl.mixing = true; }
      });
  };
  if (phoneMesh && o.phone) getTex(o.phone[0], o.phone[1]).then((t) => { phoneMesh.material.uniforms.tScr.value = t; phoneMesh.material.uniforms.tScr2.value = t; if (t.userData.video && !still) t.userData.video.play().catch(() => {}); });
  ctl.initScreen = (sc) => { curScr = -2; return getTex(sc[0], sc[1]).then((t) => { if (!screenMesh) return; const u = screenMesh.material.uniforms; u.tScr.value = t; u.tScr2.value = t; }); };
  ctl.setStill = (v) => { still = v; vids.forEach((x) => (v ? x.pause() : x.play().catch(() => {}))); };

  /* ----- post: bloom, clear zones, fade ----- */
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: lite ? 0 : 4 });
  const composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), lite ? 0.2 : 0.26, 0.45, 0.7); composer.addPass(bloom);
  const MASKS = 3;
  const fin = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uRes: { value: new THREE.Vector2(100, 100) }, uR: { value: Array.from({ length: MASKS }, () => new THREE.Vector4(-1e4, -1e4, -1e4, -1e4)) }, uF: { value: Array.from({ length: MASKS }, () => new THREE.Vector2(0, 1)) }, uFade: { value: 1 }, uBg: { value: new THREE.Vector3(BG[0], BG[1], BG[2]) } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime, uFade; uniform vec2 uRes; uniform vec4 uR[${MASKS}]; uniform vec2 uF[${MASKS}]; uniform vec3 uBg; varying vec2 vUv;
      float h21(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
      void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb; vec2 px = vec2(vUv.x, 1. - vUv.y) * uRes; float m = 1.;
        for (int i = 0; i < ${MASKS}; i++) { vec4 r = uR[i]; vec2 ce = (r.xy + r.zw) * .5, hs = (r.zw - r.xy) * .5; vec2 q = abs(px - ce) - hs; float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.); m *= smoothstep(uF[i].x, uF[i].x + uF[i].y, d); }
        c = mix(uBg, c, m * uFade); c += (h21(vUv * uRes + uTime * 61.) - .5) * .004; gl_FragColor = vec4(c, 1.); }` });
  composer.addPass(fin); composer.addPass(new OutputPass());

  /* ----- frame, projection and events ----- */
  const F = { W: 100, H: 100, rx: 0, ry: 0, sw: 100, sh: 100, fx: 1, fy: 0.5 };
  let quality = 0, time = 0, scroll = 0, zoom = 1, zoomT = 1, zc = [0.5, 0.5], zcT = [0.5, 0.5], ptr = { x: 0, y: 0, tx: 0, ty: 0, on: 0 }, idleAt = 2.5, running = false, lower = false, raf = 0, lastT = 0, ftimes = [];
  const events = [];
  const setFrame = (f) => {
    Object.assign(F, f);
    const dpr = Math.min(window.devicePixelRatio || 1, lite ? 1.5 : 1.75) * [1, 0.82, 0.66, 0.5][quality];
    renderer.setPixelRatio(dpr); renderer.setSize(F.W, F.H, false); composer.setPixelRatio(dpr); composer.setSize(F.W, F.H);
    const ph = Math.max(F.sh, F.sw / A), pw = ph * A;
    U.uSize.value.set(pw, ph); U.uOff.value.set(F.rx + (F.sw - pw) * F.fx, F.ry + (F.sh - ph) * F.fy); U.uCanvas.value.set(F.W, F.H); U.uAsp.value = F.W / F.H;
    fin.uniforms.uRes.value.set(F.W, F.H);
  };
  const warpJS = (p) => { const x = zc[0] + (p[0] - zc[0]) * zoom + U.uPar.value.x * 0, y = zc[1] + (p[1] - zc[1]) * zoom; return [x, y]; };
  const project = (p) => { const q = warpJS(p); return { x: U.uOff.value.x + q[0] * U.uSize.value.x, y: U.uOff.value.y + q[1] * U.uSize.value.y }; };
  const T = (m) => (m.top || m.pos);
  const select = (i, instant) => {
    const m = D.machines[i], t0 = time;
    zcT = [m.pos[0], m.pos[1]]; zoomT = 1.03;
    if (instant) { ctl.sel = i; showScreen(i); return; }
    const d1 = 1.0, d2 = 0.8;
    spawn(deckN - 1, 7, t0, d1, 0.07, 1.3, 3.0, 0);
    for (let k = 0; k < deckN - 1; k++) spawn(k, 3, t0 + 0.3, d1 * 0.8, 0.05, 1.0, 2.4, 0);
    spawn(deckN + i, 9, t0 + d1, d2, 0.09, 1.2, 3.0, 0);
    events.push({ at: t0 + d1 + d2, f: () => {
      ctl.sel = i; showScreen(i);
      const bx = m.pos[0], by = m.pos[1], ty = T(m)[1], hw = (m.w || 0.04) * 0.5 * (D.aspect * 0.5), hh = by - ty;
      const lamps = (D.racks || []).filter((k) => Math.abs(k[0] - bx) < hw * 0.9 && k[1] > ty - 0.004 && k[1] < by + 0.004).slice(0, 55);
      lamps.forEach((k, n) => addDyn(k[0], k[1], k[2], 5, [1, 0.74, 0.34, 0.8], 0.0048, time, (by - k[1]) / Math.max(hh, 0.01) * 0.8 + (n % 5) * 0.02));
      for (let n = 0; n < 4; n++) addDyn(bx, by - hh * (0.15 + n * 0.25), 1, 1, [1, 0.66, 0.26, 0.16], 0.06, time + n * 0.2);
      D.machines.map((n, k) => ({ k, d: Math.hypot(n.pos[0] - m.pos[0], n.pos[1] - m.pos[1]) })).filter((a) => a.k !== i).sort((a, b) => a.d - b.d).slice(0, 2).forEach((a) => spawn(deckN + a.k, 3, time + 0.1, 0.9, 0.07, 1.0, 1.8, 0));
    } });
    events.push({ at: t0 + d1 + d2 + 0.45, f: () => o.onArrive && o.onArrive(i) });
  };
  const frameOnce = (dtIn) => {
    const dt = Math.min(0.05, dtIn); time += dt; U.uTime.value = time; fin.uniforms.uTime.value = time;
    for (let i = events.length - 1; i >= 0; i--) if (time >= events[i].at) { const e = events.splice(i, 1)[0]; e.f(); }
    if (time > idleAt && !events.length) { idleAt = time + 2.2 + Math.random() * 2.4; spawn(deckN + Math.floor(Math.random() * D.machines.length), 3, time, 0.9, 0.08, 0.9, 1.8, Math.random() < 0.2 ? 1 : 0); }
    ptr.x += (ptr.tx - ptr.x) * Math.min(1, dt * 4); ptr.y += (ptr.ty - ptr.y) * Math.min(1, dt * 4);
    U.uPtr.value.set(ptr.tx, ptr.ty, ptr.on);
    if (ctl.mixing && screenMesh) { const u = screenMesh.material.uniforms, k = Math.min(1, (time - ctl.mixT) / 0.7); u.uMix.value = k; if (k >= 1) { u.tScr.value = u.tScr2.value; u.uMix.value = 0; ctl.mixing = false; } }
    const a = 1 - Math.exp(-dt * 2.4);
    zoom += (zoomT - zoom) * a; zc[0] += (zcT[0] - zc[0]) * a; zc[1] += (zcT[1] - zc[1]) * a;
    U.uZoom.value = zoom; U.uZc.value.set(zc[0], zc[1]);
    U.uPar.value.set((ptr.x * 0.018 + Math.sin(time * 0.1) * 0.006), (ptr.y * -0.01 + Math.cos(time * 0.08) * 0.003));
    U.uFade.value = 1 - sstep(0.5, 1, scroll); fin.uniforms.uFade.value = U.uFade.value;
    composer.render(dt);
    renderer.autoClear = false; renderer.setRenderTarget(null); renderer.render(scene2, camera); renderer.autoClear = true;
    if (o.onFrame) o.onFrame(project);
  };
  const setQuality = (q) => { quality = q; setFrame(F); amb.g.instanceCount = Math.floor(ambN * [1, 0.8, 0.6, 0.45][q]); };
  // Frame time measured before the picture is shown: the size is chosen here, so nothing has to change in view.
  ctl.fit = (ms) => { if (ms > 18) setQuality(ms > 45 ? 3 : ms > 30 ? 2 : 1); };
  const loop = (ts) => {
    raf = 0; if (!running || ctl.disposed) return;
    const dt = lastT ? (ts - lastT) / 1000 : 0.016; lastT = ts;
    // A new size empties the canvas, so it is set right before the frame that fills it again, never after.
    if (lower) { lower = false; setQuality(quality + 1); frameOnce(0); }
    frameOnce(dt);
    ftimes.push(dt * 1000);
    if (ftimes.length > 40) { const avg = ftimes.reduce((x, c) => x + c, 0) / ftimes.length; ftimes = []; ctl.avg = avg; if (avg > 30 && quality < 3) lower = true; }
    raf = requestAnimationFrame(loop);
  };
  ctl.run = (on) => { running = on; if (on && !raf && !ctl.disposed && !ctl.lost) { lastT = 0; raf = requestAnimationFrame(loop); } };
  o.canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); ctl.lost = true; running = false; if (o.onLost) o.onLost(); });
  o.canvas.addEventListener('webglcontextrestored', () => { ctl.lost = false; if (o.onRestored) o.onRestored(); });
  Object.assign(ctl, { showScreen, setFrame, select, project: (p) => project(p), machine: (i) => project(D.machines[i].pos), deviceLabel: () => project(D.device.label || D.glows[0]),
    pointer: (x, y, on) => { ptr.tx = x; ptr.ty = y; ptr.on = on; }, scroll: (s) => { scroll = s; }, hover: () => {},
    mask: (i, x0, y0, x1, y1, pad, feather) => { fin.uniforms.uR.value[i].set(x0, y0, x1, y1); fin.uniforms.uF.value[i].set(pad, feather); },
    quality: () => quality, advance: (sec) => { let t = 0; while (t < sec) { frameOnce(0.033); t += 0.033; } }, frame: () => frameOnce(0.0001),
    dispose: () => { ctl.disposed = true; running = false; cancelAnimationFrame(raf); renderer.dispose(); }, scene, renderer, composer, passes: { bloom, fin }, landN: D.machines.length });
  setFrame({ W: o.W, H: o.H, sw: o.W, sh: o.H, rx: 0, ry: 0 });
  ctl.ready = () => Promise.all(waits);
  return ctl;
}
