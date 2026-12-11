// Playera de partículas: se deshace con el puntero y vuelve a formarse.

/* ---------- geometría 2D de la playera ---------- */
const T = 0.34, R = 0.6; // grosor y radio de inflado
const hash = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
  const a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b - 0.5;
}
const neckY = (x, back) => 1.40 - (back ? 0.07 : 0.30) * Math.pow(Math.max(0, Math.cos(Math.PI / 2 * x / 0.36)), 1.2);
const hemY = x => -1.5 + 0.035 * Math.sin(x * 7);

function linePts(a, b, n) { const o = []; for (let i = 0; i < n; i++) { const t = i / n; o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } return o; }

// contorno como segmentos {x1,y1,x2,y2,abierto}
function contorno(back) {
  const pts = []; // [x,y,abiertoDelSegmentoQueLlega]
  const add = (list, open) => list.forEach(p => pts.push([p[0], p[1], open]));
  const S = [1.02, 1.12], C1 = [1.62, 0.5], C2 = [1.26, 0.15], A = [0.86, -0.08], H = [0.9, -1.5];
  const m = p => [-p[0], p[1]];
  add([[0.36, 1.40]], false);
  add(linePts([0.36, 1.40], S, 6), false);
  add(linePts(S, C1, 10), false);
  add(linePts(C1, C2, 6), true);
  add(linePts(C2, A, 8), false);
  add(linePts(A, H, 14), false);
  const hem = []; for (let i = 0; i <= 40; i++) { const x = 0.9 - 1.8 * i / 40; hem.push([x, hemY(x)]); }
  add(hem, true);
  add(linePts(m(H), m(A), 14), false);
  add(linePts(m(A), m(C2), 8), false);
  add(linePts(m(C2), m(C1), 6), true);
  add(linePts(m(C1), m(S), 10), false);
  add(linePts(m(S), [-0.36, 1.40], 6), false);
  const neck = []; for (let i = 0; i <= 24; i++) { const x = -0.36 + 0.72 * i / 24; neck.push([x, neckY(x, back)]); }
  add(neck, true);
  add([[0.36, 1.40]], true);
  const segs = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    if (a[0] === b[0] && a[1] === b[1]) continue;
    segs.push([a[0], a[1], b[0], b[1], a[2]]);
  }
  return segs;
}

function crearCampo(back) {
  const segs = contorno(back);
  const cerr = new Float32Array(segs.filter(s => !s[4]).flatMap(s => s.slice(0, 4)));
  const sg = new Float32Array(segs.length * 4); segs.forEach((s, i) => sg.set(s.slice(0, 4), i * 4));
  const dentro = (x, y) => {
    let c = false;
    for (let i = 0; i < sg.length; i += 4) {
      const x1 = sg[i], y1 = sg[i + 1], x2 = sg[i + 2], y2 = sg[i + 3];
      if ((y1 > y) !== (y2 > y) && x < (x2 - x1) * (y - y1) / (y2 - y1) + x1) c = !c;
    }
    return c;
  };
  const dist = (x, y) => {
    let m = 9;
    for (let i = 0; i < cerr.length; i += 4) {
      const x1 = cerr[i], y1 = cerr[i + 1], dx = cerr[i + 2] - x1, dy = cerr[i + 3] - y1;
      const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy)));
      const ex = x - x1 - dx * t, ey = y - y1 - dy * t, d = ex * ex + ey * ey;
      if (d < m) m = d;
    }
    return Math.sqrt(m);
  };
  const f = (x, y) => {
    const d = dist(x, y), t = Math.min(d / R, 1), u = 1 - t;
    const pleat = (noise(x * 3.1 + 7, y * 2.3) + 0.5 * noise(x * 7.3, y * 6.1 + 3)) * 0.07 * Math.min(1, d / 0.35);
    return T * Math.sqrt(Math.max(0, 1 - u * u)) * (1 + 0.18 * Math.max(0, (y + 0.4) / 1.9)) + pleat;
  };
  return { f, dentro };
}

/* ---------- construcción de partículas ---------- */
const PAL = { rosa: [238, 174, 180], coral: [209, 114, 121], blanco: [255, 255, 255], salvia: [194, 202, 196] };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

async function construir(N, cede, abortado) {
  const campo = [crearCampo(false), crearCampo(true)];
  const home = [], col = [], nor = [], rnd = [];
  const E = 0.01;
  const push = (x, y, back, c, mul, lift = 0) => {
    const { f } = campo[back];
    const s = back ? -1 : 1, z0 = f(x, y);
    let fx = (f(x + E, y) - z0) / E, fy = (f(x, y + E) - z0) / E;
    const g = Math.hypot(fx, fy); if (g > 4) { fx *= 4 / g; fy *= 4 / g; }
    const z = s * (z0 + lift);
    home.push(x, y, z);
    const n = [-fx * s, -fy * s, s]; const l = Math.hypot(...n); nor.push(n[0] / l, n[1] / l, n[2] / l);
    col.push(c[0] / 255, c[1] / 255, c[2] / 255);
    rnd.push(Math.random(), mul);
  };
  const paso = 0.0062 * Math.sqrt(45000 / N);
  const costura = (pts, caras = [0, 1], inset = 0) => {
    let s = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (let u = 0; u < len; u += paso, s += paso) {
        if (s % 0.13 > 0.075) continue;
        const t = u / len;
        for (const back of caras) for (let r = 0; r < 2; r++)
          push(a[0] + (b[0] - a[0]) * t + (Math.random() - .5) * .006, a[1] + (b[1] - a[1]) * t + (Math.random() - .5) * .006, back, PAL.blanco, 1.35, 0.014 + inset);
      }
    }
  };
  const curva = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n));
  // costuras: hilván en cuello, sisas, puños, dobladillo
  costura(curva(60, t => { const x = -0.36 + 0.72 * t; return [x, neckY(x, 0) - 0.075]; }), [0]);
  costura(curva(60, t => { const x = -0.36 + 0.72 * t; return [x, neckY(x, 1) - 0.07]; }), [1]);
  for (const m of [1, -1]) {
    costura(curva(40, t => [m * (1.02 - 0.16 * t - 0.07 * Math.sin(Math.PI * t)), 1.12 - 1.2 * t]));
    costura(linePts([m * 1.57, 0.43], [m * 1.22, 0.08], 12).concat([[m * 1.22, 0.08]]));
    costura(linePts([m * 0.36, 1.40], [m * 1.02, 1.12], 20).concat([[m * 1.02, 1.12]]), [0, 1], 0);
  }
  costura(curva(120, t => { const x = 0.88 - 1.76 * t; return [x, hemY(x) + 0.09]; }));
  const nCost = home.length / 3;
  // cuello acanalado: banda densa
  const nBanda = Math.round(N * 0.025);
  for (let i = 0; i < nBanda; i++) {
    const back = i & 1, x = (Math.random() - .5) * 0.72, y = neckY(x, back) - Math.random() * 0.06;
    push(x, y, back, mix(PAL.salvia, PAL.blanco, Math.random() * .7), 1, 0.012);
  }
  // etiqueta en el cuello, por dentro de la espalda
  for (let i = 0; i < Math.round(N * 0.012); i++) {
    const x = (Math.random() - .5) * 0.3, y = 1.20 + Math.random() * 0.16;
    push(x, y, 1, PAL.blanco, 1.1, -0.04);
  }
  for (let i = 0; i < 140; i++) {
    const t = i / 140 * 4, e = t | 0, p = t - e;
    const x = [(-0.15 + 0.3 * p), 0.15, (0.15 - 0.3 * p), -0.15][e], y = [1.20, 1.20 + 0.16 * p, 1.36, 1.36 - 0.16 * p][e];
    push(x, y, 1, PAL.coral, 1.3, -0.055);
  }
  // cuerpo: dos caras
  const bb = [-1.65, 1.65, -1.55, 1.45];
  const resto = N - home.length / 3;
  let t0 = performance.now(), it = 0;
  for (let i = 0; i < resto;) {
    if ((++it & 255) === 0 && performance.now() - t0 > 8) { await cede(); if (abortado()) return null; t0 = performance.now(); }
    const back = i & 1, x = bb[0] + Math.random() * (bb[1] - bb[0]), y = bb[2] + Math.random() * (bb[3] - bb[2]);
    if (!campo[back].dentro(x, y)) continue;
    const u = sstep(-1.5, 0.3, y), r = Math.random();
    let c = back ? mix(PAL.coral, PAL.rosa, u * 0.55) : mix(PAL.coral, PAL.rosa, u);
    if (!back && y > 0.2) c = mix(c, PAL.blanco, sstep(0.2, 1.4, y) * 0.25);
    if (r < 0.08) c = PAL.blanco; else if (r < 0.14) c = PAL.salvia; else if (r < 0.24) c = mix(c, PAL.coral, 0.7);
    if (back && r > 0.65) c = mix(c, PAL.salvia, 0.5);
    push(x, y, back, c, 0.85 + Math.random() * 0.4);
    i++;
  }
  void nCost;
  return { home: new Float32Array(home), col: new Float32Array(col), nor: new Float32Array(nor), rnd: new Float32Array(rnd), n: home.length / 3 };
}

/* ---------- escena ---------- */
export function iniciar(escena) {
  const ac = new AbortController(), { signal } = ac;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const movil = matchMedia('(max-width: 759px), (pointer: coarse)').matches;
  let raf = 0, renderer, geo, material, lienzo, ro, io, escritorio;
  const mostrarFallback = () => escena.classList.remove('listo');
  const abortado = () => signal.aborted;
  // espera que se resuelve también al limpiar (después se comprueba la señal)
  const esperar = (arranca, cancela) => new Promise(r => {
    if (signal.aborted) return r();
    const id = arranca(r);
    signal.addEventListener('abort', () => { cancela(id); r(); }, { once: true });
  });
  const cede = () => esperar(
    r => self.requestIdleCallback ? requestIdleCallback(r, { timeout: 40 }) : setTimeout(r, 0),
    id => self.requestIdleCallback ? cancelIdleCallback(id) : clearTimeout(id));
  const cuadros = () => esperar(r => requestAnimationFrame(() => { raf = requestAnimationFrame(r); }), () => cancelAnimationFrame(raf));
  const alCargar = () => esperar(r => addEventListener('load', r, { once: true, signal }), () => {});

  async function run() {
  // el SVG de respaldo se ve mientras tanto: tras el primer pintado y en reposo
  if (movil && document.readyState !== 'complete') { await alCargar(); if (abortado()) return; }
  await cuadros(); if (abortado()) return;
  await cede(); if (abortado()) return;
  let THREE;
  try { THREE = await import('./three-minimo.js'); } catch { return mostrarFallback(); }
  if (abortado()) return;
  const N = movil ? 9000 : 45000;
  lienzo = document.createElement('canvas');
  lienzo.setAttribute('role', 'img');
  lienzo.setAttribute('aria-label', 'Playera en tres dimensiones hecha de partículas. Se deshace cuando pasas el cursor por encima y se vuelve a formar.');
  try {
    renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: !movil, alpha: true, powerPreference: 'high-performance' });
  } catch { return mostrarFallback(); }
  const PR0 = Math.min(devicePixelRatio || 1, movil ? 1.5 : 2);
  let PR = PR0;
  renderer.setPixelRatio(PR);
  renderer.setClearColor(0x000000, 0);

  const fov = 30;
  escritorio = matchMedia('(min-width: 900px)');
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 50);
  const scene = new THREE.Scene();
  const modelo = new THREE.Group();
  scene.add(modelo);

  const d = await construir(N, cede, abortado);
  if (abortado() || !d) return;
  geo = new THREE.BufferGeometry();
  const pos = new Float32Array(d.home);
  const attrPos = new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('position', attrPos);
  geo.setAttribute('aHome', new THREE.BufferAttribute(d.home, 3));
  geo.setAttribute('aColor', new THREE.BufferAttribute(d.col, 3));
  geo.setAttribute('aNormal', new THREE.BufferAttribute(d.nor, 3));
  geo.setAttribute('aRand', new THREE.BufferAttribute(d.rnd, 2));
  const n = d.n;

  material = new THREE.ShaderMaterial({
    uniforms: { uSize: { value: 0.0163 * Math.sqrt(45000 / n) * (movil ? 1.6 : 1.45) }, uScale: { value: 600 } },
    alphaToCoverage: !movil,
    vertexShader: `
      attribute vec3 aHome; attribute vec3 aColor; attribute vec3 aNormal; attribute vec2 aRand;
      uniform float uSize; uniform float uScale;
      varying vec3 vColor; varying vec3 vN; varying float vDisp; varying float vRot;
      void main() {
        float disp = length(position - aHome);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        float k = (1.0 + 0.9 * smoothstep(0.0, 0.6, disp)) * (1.0 - 0.4 * smoothstep(1.5, 3.5, disp));
        gl_PointSize = uSize * aRand.y * k * uScale / -mv.z;
        gl_Position = projectionMatrix * mv;
        vColor = aColor; vN = normalMatrix * aNormal; vDisp = disp; vRot = aRand.x * 6.2832 + disp * 7.0;
      }`,
    fragmentShader: `
      varying vec3 vColor; varying vec3 vN; varying float vDisp; varying float vRot;
      void main() {
        vec2 q = gl_PointCoord - 0.5;
        float c = cos(vRot), s = sin(vRot);
        q = vec2(c * q.x - s * q.y, s * q.x + c * q.y);
        float e = mix(1.0, 0.4, smoothstep(0.02, 0.3, vDisp));
        float r = length(vec2(q.x, q.y / e));
        float a = 1.0 - smoothstep(0.42, 0.5, r);
        if (a < ${movil ? '0.5' : '0.02'}) discard;
        vec3 n = normalize(vN);
        float dentro = 1.0;
        if (n.z < 0.0) { n = -n; dentro = 0.78; }
        vec3 L = normalize(vec3(-0.45, 0.65, 0.62));
        float lam = max(dot(n, L), 0.0);
        float rim = pow(1.0 - n.z, 2.0) * 0.12;
        vec3 col = vColor * (0.42 + 0.78 * lam) * dentro + rim;
        gl_FragColor = vec4(col, ${movil ? '1.0' : 'a'});
      }`
  });
  const puntos = new THREE.Points(geo, material);
  puntos.frustumCulled = false;
  modelo.add(puntos);

  /* simulación en CPU */
  const vel = new Float32Array(n * 3), delay = new Float32Array(n), despierta = new Uint8Array(n), fase = new Float32Array(n);
  for (let i = 0; i < n; i++) fase[i] = Math.random() * 6.28;
  let hayActivas = false;
  const desordenar = (cerca) => {
    for (let i = 0; i < n; i++) {
      const j = i * 3;
      let x = Math.random() - .5, y = Math.random() - .5, z = Math.random() - .5;
      const l = Math.hypot(x, y, z) || 1, r = (cerca ? 1.2 : 2.2) + Math.random() * (cerca ? 2 : 3);
      pos[j] = d.home[j] + x / l * r; pos[j + 1] = d.home[j + 1] + y / l * r; pos[j + 2] = d.home[j + 2] + z / l * r;
      vel[j] = vel[j + 1] = vel[j + 2] = 0;
      delay[i] = Math.random() * 1.1; despierta[i] = 1;
    }
    hayActivas = true;
    attrPos.needsUpdate = true;
  };
  const explotar = (cx, cy) => {
    for (let i = 0; i < n; i++) {
      const j = i * 3;
      let dx = pos[j] - cx + (Math.random() - .5) * .6, dy = pos[j + 1] - cy + (Math.random() - .5) * .6, dz = pos[j + 2] + (Math.random() - .5) * .8;
      const l = Math.hypot(dx, dy, dz) || 1, v = 1 + Math.random() * 2.6;
      vel[j] += dx / l * v; vel[j + 1] += dy / l * v; vel[j + 2] += dz / l * v;
      delay[i] = 0.15 + Math.random() * 0.9; despierta[i] = 1;
    }
    hayActivas = true;
  };

  const K = 22, C = 8;
  const RAD = 0.55, RAD2 = RAD * RAD;
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const inv = new THREE.Matrix4();
  const hit = { on: false, x: 0, y: 0, px: 0, py: 0, vx: 0, vy: 0, nuevo: false };
  const ptr = { x: 0, y: 0, sobre: false };
  const vo = new THREE.Vector3(), vd = new THREE.Vector3(), pp = [0, 0];
  let tilt = { x: 0, y: 0 };

  function proyectar() {
    ndc.set(ptr.x, ptr.y);
    raycaster.setFromCamera(ndc, camera);
    inv.copy(modelo.matrixWorld).invert();
    const o = vo.copy(raycaster.ray.origin).applyMatrix4(inv);
    const dr = vd.copy(raycaster.ray.direction).transformDirection(inv);
    const zp = 0.2;
    const t = (zp - o.z) / dr.z;
    if (!(t > 0)) return null;
    pp[0] = o.x + dr.x * t; pp[1] = o.y + dr.y * t;
    return pp;
  }

  function actualizar(dt, t) {
    let hx = 0, hy = 0, usar = false;
    if (hit.on) {
      const p = proyectar();
      if (p) {
        hx = p[0]; hy = p[1]; usar = true;
        if (hit.nuevo) { hit.px = hx; hit.py = hy; hit.nuevo = false; }
        const a = Math.min(1, dt * 12);
        hit.vx += ((hx - hit.px) / dt - hit.vx) * a; hit.vy += ((hy - hit.py) / dt - hit.vy) * a;
        hit.px = hx; hit.py = hy;
      }
    }
    if (!hayActivas && !usar) return;
    let activas = 0;
    for (let i = 0; i < n; i++) {
      const j = i * 3;
      let px = pos[j], py = pos[j + 1], pz = pos[j + 2];
      if (usar) {
        const dx = px - hx, dy = py - hy, q = dx * dx + dy * dy;
        if (q < RAD2) {
          const dd = Math.sqrt(q) || 1e-4, w = 1 - dd / RAD, w2 = w * w;
          if (!despierta[i] || delay[i] <= 0) {
            const v = (1.6 + Math.random() * 2.2) * w2 + 0.2;
            vel[j] += dx / dd * v + hit.vx * 0.18 * w2 + (Math.random() - .5) * 0.8;
            vel[j + 1] += dy / dd * v + hit.vy * 0.18 * w2 + (Math.random() - .5) * 0.8;
            vel[j + 2] += (Math.random() - .3) * 2.2 * w2 * Math.sign(d.home[j + 2] || 1);
            delay[i] = 0.25 + Math.random() * 0.8;
            despierta[i] = 1;
          } else if (delay[i] < 0.35) delay[i] = 0.35;
        }
      }
      if (!despierta[i]) continue;
      activas++;
      let vx = vel[j], vy = vel[j + 1], vz = vel[j + 2];
      const ph = fase[i];
      if (delay[i] > 0) {
        delay[i] -= dt;
        // campo sin divergencia: remolinos
        vx += Math.sin(py * 2.7 + t * 1.7 + ph) * 3.2 * dt;
        vy += (Math.sin(pz * 2.9 + t * 1.3 + ph * 1.7) * 3.2 - 1.2) * dt;
        vz += Math.sin(px * 2.5 + t * 1.9 + ph * 0.6) * 3.2 * dt;
        const dr = 1 - 1.6 * dt; vx *= dr; vy *= dr; vz *= dr;
      } else {
        const ex = d.home[j] - px, ey = d.home[j + 1] - py, ez = d.home[j + 2] - pz;
        const sw = Math.min(1, Math.hypot(ex, ey, ez)) * 1.4;
        vx += (ex * K - vx * C + Math.sin(py * 3 + t * 2 + ph) * sw) * dt;
        vy += (ey * K - vy * C + Math.sin(pz * 3 + t * 2.2 + ph) * sw) * dt;
        vz += (ez * K - vz * C + Math.sin(px * 3 + t * 1.8 + ph) * sw) * dt;
        if (ex * ex + ey * ey + ez * ez < 1e-6 && vx * vx + vy * vy + vz * vz < 1e-4) {
          pos[j] = d.home[j]; pos[j + 1] = d.home[j + 1]; pos[j + 2] = d.home[j + 2];
          vel[j] = vel[j + 1] = vel[j + 2] = 0; despierta[i] = 0; continue;
        }
      }
      vel[j] = vx; vel[j + 1] = vy; vel[j + 2] = vz;
      pos[j] = px + vx * dt; pos[j + 1] = py + vy * dt; pos[j + 2] = pz + vz * dt;
    }
    hayActivas = activas > 0;
    if (hayActivas) attrPos.needsUpdate = true;
  }

  /* tamaño y cámara */
  let aw = 0, ah = 0;
  function ajustar(forzar) {
    const w = escena.clientWidth, h = escena.clientHeight;
    if (!w || !h) return;
    if (w === aw && h === ah && !forzar) return;
    aw = w; ah = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const alto = 3.75, ancho = 4.05, ancho_ = escritorio.matches;
    const aspRegion = ancho_ ? camera.aspect * 0.56 : camera.aspect;
    const dist = Math.max(alto, ancho / aspRegion) / (2 * Math.tan(fov * Math.PI / 360));
    // desplaza la playera al centro de la columna derecha (72% del ancho)
    modelo.position.x = ancho_ ? 0.22 * 2 * dist * Math.tan(fov * Math.PI / 360) * camera.aspect : 0;
    camera.position.set(0, 0.25, dist);
    camera.lookAt(0, -0.04, 0);
    camera.updateProjectionMatrix();
    material.uniforms.uScale.value = h * renderer.getPixelRatio() / (2 * Math.tan(fov * Math.PI / 360));
    if (quieto) dibujar();
  }
  const pintarPR = pr => { PR = pr; renderer.setPixelRatio(pr); ajustar(true); };
  function dibujar() { modelo.rotation.set(0.04, 0.22, 0); modelo.updateMatrixWorld(); renderer.render(scene, camera); }
  ajustar(true);
  if (!lienzo.isConnected) escena.appendChild(lienzo);
  try { if (renderer.compileAsync) await renderer.compileAsync(scene, camera); else renderer.compile(scene, camera); } catch {}
  if (abortado()) return;
  escena.classList.add('listo');
  ro = new ResizeObserver(() => ajustar());
  ro.observe(escena);

  if (quieto) { dibujar(); return; }

  /* puntero */
  const hero = escena.closest('.hero') || escena;
  const mover = e => {
    if (e.target.closest && e.target.closest('a')) { salir(); return false; }
    const r = escena.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 2 - 1, y = -(((e.clientY - r.top) / r.height) * 2 - 1);
    if (Math.abs(x) > 1 || Math.abs(y) > 1) { salir(); return false; }
    ptr.x = x; ptr.y = y;
    if (!hit.on) hit.nuevo = true;
    hit.on = true; ptr.sobre = true;
    return true;
  };
  hero.addEventListener('pointermove', mover, { signal });
  const salir = () => { hit.on = false; ptr.sobre = false; hit.vx = hit.vy = 0; };
  hero.addEventListener('pointerleave', salir, { signal });
  hero.addEventListener('pointercancel', salir, { signal });
  let toque = null;
  hero.addEventListener('pointerup', e => {
    if (e.pointerType !== 'mouse') {
      // solo un tap corto explota; los toques para hacer scroll no
      if (toque && toque.id === e.pointerId && Math.hypot(e.clientX - toque.x, e.clientY - toque.y) < 10 && e.timeStamp - toque.t < 300 && mover(e)) {
        modelo.updateMatrixWorld();
        const p = proyectar();
        explotar(p ? p[0] : 0, p ? p[1] : 0);
      }
      toque = null;
      salir();
    }
  }, { signal });
  hero.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse') { toque = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp }; return; }
    if (!mover(e)) return;
    modelo.updateMatrixWorld();
    const p = proyectar();
    explotar(p ? p[0] : 0, p ? p[1] : 0);
  }, { signal });

  /* bucle */
  desordenar(false);
  let visible = true, corriendo = false, ultimo = 0, reloj = 0, prev = 0, par = 0, nivel = 0, suma = 0, cnt = 0;
  const bajar = () => {
    nivel++; suma = cnt = 0;
    if (nivel === 1) pintarPR(Math.min(PR, 1.25));
    else if (nivel === 2) pintarPR(1);
    else if (nivel === 3) geo.setDrawRange(0, Math.floor(n * 0.6));
  };
  function cuadro(ahora) {
    if (signal.aborted || !visible || document.hidden) { corriendo = false; return; }
    // calidad adaptativa: media de 45 cuadros del rAF
    const raw = ahora - prev; prev = ahora;
    if (raw < 200 && nivel < 3 && ++cnt > 5) { suma += raw; if (cnt === 50) { if (suma / 45 > 22) bajar(); else suma = cnt = 0; } }
    const activo = hit.on || hayActivas;
    if (movil && !activo && (par ^= 1)) { raf = requestAnimationFrame(cuadro); return; }
    const dt = Math.min((ahora - ultimo) / 1000 || 0.016, 1 / 30);
    ultimo = ahora; reloj += dt;
    const ry = Math.sin(reloj * 0.55) * 0.436;
    const tx = ptr.sobre ? -ptr.y * 0.22 : 0, ty = ptr.sobre ? ptr.x * 0.3 : 0;
    const a = 1 - Math.exp(-dt * 4);
    tilt.x += (tx - tilt.x) * a; tilt.y += (ty - tilt.y) * a;
    modelo.rotation.set(0.05 + tilt.x, ry + tilt.y, 0);
    modelo.updateMatrixWorld();
    actualizar(dt, reloj);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(cuadro);
  }
  const arrancar = () => { if (corriendo || !visible || document.hidden) return; corriendo = true; ultimo = prev = performance.now(); suma = cnt = 0; raf = requestAnimationFrame(cuadro); };
  io = new IntersectionObserver(es => { visible = es[0].isIntersecting; arrancar(); });
  io.observe(escena);
  document.addEventListener('visibilitychange', arrancar, { signal });
  arrancar();
  }

  run().catch(() => { if (!abortado()) mostrarFallback(); });

  return () => {
    ac.abort();
    cancelAnimationFrame(raf);
    ro?.disconnect();
    io?.disconnect();
    geo?.dispose();
    material?.dispose();
    if (renderer) { renderer.dispose(); renderer.forceContextLoss(); }
    lienzo?.remove();
    mostrarFallback();
  };
}
