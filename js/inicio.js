// Vuelo 3D: el scroll mueve la camara por el mundo. Solo transform y opacity.
const vuelo = document.querySelector('.vuelo');
const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (vuelo && !sinMovimiento) iniciar();

function iniciar() {
  const $$ = (s) => [...vuelo.querySelectorAll(s)];
  const escena = vuelo.querySelector('.escena');
  const mundo = vuelo.querySelector('.mundo');
  const portada = vuelo.querySelector('.portada');
  const final = vuelo.querySelector('.final-pag');
  const losas = $$('.losa');
  const objs = $$('.obj').map((el) => ({ el, z: +el.dataset.z, o: -1 }));
  const banners = $$('.banner').map((el, i) => ({ el, i: i + 1, lado: i % 2 ? 1 : -1, o: -1, vis: true, pe: true }));

  const A = 0.16, C = 0.80, E = 0.95, FIN = 9000, PASO = 1800;
  const U = [0.15, 0.34, 0.52, 0.70]; // posicion (en B) de cada detencion
  const mq = matchMedia('(max-width: 759px)');
  let D, off, top, rango, claves, tangentes;

  // Camara: curva monotona cubica (Fritsch-Carlson) con tramos lentos ante cada banner.
  function trazado() {
    D = mq.matches ? 200 : 400;
    off = mq.matches ? 0 : 0.14;
    const h = 0.045;
    claves = [[0, 0]];
    banners.forEach((b, k) => {
      const c = PASO * b.i - D;
      claves.push([U[k] - h, c - 120], [U[k] + h, c + 120]);
    });
    claves.push([1, FIN]);
    const n = claves.length;
    const d = [], m = [];
    for (let i = 0; i < n - 1; i++) d[i] = (claves[i + 1][1] - claves[i][1]) / (claves[i + 1][0] - claves[i][0]);
    m[0] = d[0]; m[n - 1] = d[n - 2];
    for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
    for (let i = 0; i < n - 1; i++) {
      const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b;
      if (s > 9) { const t = 3 / Math.sqrt(s); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i]; }
    }
    tangentes = m;
  }
  function camara(u) {
    if (u <= 0) return 0;
    if (u >= 1) return FIN;
    let i = 0;
    while (claves[i + 1][0] < u) i++;
    const [x0, y0] = claves[i], [x1, y1] = claves[i + 1];
    const h = x1 - x0, t = (u - x0) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * h * tangentes[i] +
      (-2 * t3 + 3 * t2) * y1 + (t3 - t2) * h * tangentes[i + 1];
  }

  function medir() {
    trazado();
    top = vuelo.getBoundingClientRect().top + scrollY;
    rango = vuelo.offsetHeight - escena.offsetHeight;
  }

  const lim = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
  const suave = (x) => x * x * (3 - 2 * x);
  const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const lejos = (rel) => lim((6200 - rel) / 3000);

  // Progreso suavizado (lerp independiente de FPS) y muelle del raton.
  let obj = 0, p = 0;
  const raton = { x: 0, y: 0, tx: 0, ty: 0, vx: 0, vy: 0 };
  let ultimo = 0, raf = 0;
  let tPortada = '', tFinal = '', tMundo = '';

  function pintar(dt) {
    const e = 1 - Math.exp(-dt * 8);
    p += (obj - p) * e;
    if (Math.abs(obj - p) < 1e-5) p = obj;
    for (const k of ['x', 'y']) {
      const f = 90 * (raton['t' + k] - raton[k]) - 14 * raton['v' + k];
      raton['v' + k] += f * dt;
      raton[k] += raton['v' + k] * dt;
    }

    const a = ease(lim(p / A));
    const c = ease(lim((p - C) / (E - C)));
    const u = lim((p - A) / (C - A));
    const cam = camara(u);

    // camara: balanceo hacia el banner
    let sx = 0, rz = 0;
    for (const b of banners) {
      const w = 1 - suave(lim((Math.abs(cam - (PASO * b.i - D)) - 250) / 1250));
      sx += w * b.lado * off * escena.clientWidth * 0.62;
      rz += w * -b.lado * 0.7;
    }
    const m = `rotateX(${(-raton.y * 0.7).toFixed(3)}deg) rotateY(${(raton.x * 1.5).toFixed(3)}deg) rotateZ(${rz.toFixed(3)}deg) translate3d(${(-sx).toFixed(2)}px,0,${cam.toFixed(2)}px)`;
    if (m !== tMundo) { mundo.style.transform = m; tMundo = m; }

    const tp = `rotateX(${(a * 84).toFixed(3)}deg)`;
    if (tp !== tPortada) {
      portada.style.transform = tp; tPortada = tp;
      portada.style.pointerEvents = a > 0.15 ? 'none' : '';
    }
    const tf = `translate3d(0,0,-${FIN}px) rotateX(${((1 - c) * 84).toFixed(3)}deg)`;
    if (tf !== tFinal) {
      final.style.transform = tf; tFinal = tf;
      final.style.pointerEvents = c < 0.9 ? 'none' : '';
    }

    const of = lejos(FIN - cam).toFixed(3);
    if (of !== final._o) { final._o = of; final.style.opacity = of; }
    for (let k = 0; k < losas.length; k++) {
      const rel = PASO * k + PASO / 2 - cam;
      const o = rel < -PASO * 1.5 ? 0 : lim(1 - (rel - 1800) / 4200);
      const l = losas[k];
      if (l._o !== o) { l._o = o; l.style.opacity = o.toFixed(3); }
    }
    for (const ob of objs) {
      const rel = -ob.z - cam;
      const o = rel < -800 ? 0 : lejos(rel);
      if (Math.abs(o - ob.o) > 0.004) { ob.o = o; ob.el.style.opacity = o.toFixed(3); ob.el.style.visibility = o ? '' : 'hidden'; }
    }
    const r0 = D - 120;
    for (const b of banners) {
      const rel = PASO * b.i - cam;
      const o = lejos(rel) * lim((rel - (r0 - 240)) / 240);
      if (Math.abs(o - b.o) > 0.004) { b.o = o; b.el.style.opacity = o.toFixed(3); }
      const vis = rel > r0 - 240;
      const pe = vis && o > 0.6;
      if (pe !== b.pe) { b.pe = pe; b.el.style.pointerEvents = pe ? '' : 'none'; }
    }
  }

  function bucle(t) {
    const dt = Math.min((t - ultimo) / 1000, 1 / 30);
    ultimo = t;
    obj = lim((scrollY - top) / rango);
    pintar(dt);
    raf = requestAnimationFrame(bucle);
  }
  function arrancar() { cancelAnimationFrame(raf); ultimo = performance.now(); raf = requestAnimationFrame(bucle); }
  document.addEventListener('visibilitychange', () => (document.hidden ? cancelAnimationFrame(raf) : arrancar()));

  addEventListener('pointermove', (ev) => {
    if (ev.pointerType !== 'mouse') return;
    raton.tx = (ev.clientX / innerWidth - 0.5) * 2;
    raton.ty = (ev.clientY / innerHeight - 0.5) * 2;
  }, { passive: true });

  // Foco por teclado: llevar el scroll al progreso donde el banner esta de frente.
  const irA = (prog) => {
    const y = top + prog * rango;
    scrollTo({ top: y, behavior: 'instant' });
    requestAnimationFrame(() => scrollTo({ top: y, behavior: 'instant' }));
  };
  banners.forEach((b, k) => b.el.addEventListener('focusin', () => irA(A + (C - A) * U[k])));
  portada.addEventListener('focusin', () => irA(0));

  medir();
  addEventListener('resize', medir);
  addEventListener('load', medir);
  p = obj = lim((scrollY - top) / rango);
  arrancar();
}
