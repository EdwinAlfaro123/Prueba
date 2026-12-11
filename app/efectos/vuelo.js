// Vuelo 3D: el scroll mueve la camara por el mundo. Solo transform y opacity.
// iniciar(vuelo) devuelve la funcion que lo deshace por completo.
export function iniciar(vuelo) {
  if (!vuelo || matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};

  const ac = new AbortController();
  const { signal } = ac;
  const $$ = (s) => [...vuelo.querySelectorAll(s)];
  const escena = vuelo.querySelector('.escena');
  const mundo = vuelo.querySelector('.mundo');
  const portada = vuelo.querySelector('.portada');
  const final = vuelo.querySelector('.final-pag');
  const piso = vuelo.querySelector('.piso');
  const tactil = matchMedia('(pointer: coarse)').matches;
  const mq = matchMedia('(max-width: 759px)');
  // En movil: solo 4 objetos de paso (los demas se ocultan; React sigue siendo dueno de los nodos).
  const todos = $$('.obj');
  const quitados = mq.matches ? todos.filter((_, i) => ![1, 3, 6, 8].includes(i)) : [];
  quitados.forEach((el) => { el.style.display = 'none'; });
  const objs = todos.filter((el) => !quitados.includes(el)).map((el) => ({ el, z: +el.dataset.z, o: -1, d: true }));
  const banners = $$('.banner').map((el, i) => ({ el, i: i + 1, lado: i % 2 ? 1 : -1, o: -1, vis: true, pe: true, imgs: [...el.querySelectorAll('img')], cargado: false }));
  const fotosFinal = { imgs: [...final.querySelectorAll('img')], cargado: false };

  const A = 0.16, C = 0.80, E = 0.95, FIN = 9000, PASO = 1800;
  const U = [0.15, 0.34, 0.52, 0.70]; // posicion (en B) de cada detencion
  let D, off, top, rango, cw, movil, claves, tangentes, finalO = '';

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
    cw = escena.clientWidth;
    movil = mq.matches;
    anchoM = innerWidth; altoM = innerHeight;
  }

  const lim = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
  const suave = (x) => x * x * (3 - 2 * x);
  const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const lejos = (rel) => (movil ? lim((3700 - rel) / 1500) : lim((6200 - rel) / 3000));
  const mostrar = (o, on) => { if (o.d !== on) { o.d = on; o.el.style.display = on ? '' : 'none'; } };

  // Fotos del vuelo: lazy hasta que la camara se acerca; entonces carga inmediata y decodificada,
  // para que el banner no llegue vacio (un <img lazy> transformado u oculto puede no cargar a tiempo).
  function adelantar(g) {
    g.cargado = true;
    for (const img of g.imgs) {
      img.loading = 'eager';
      const dec = () => img.decode && img.decode().catch(() => {});
      img.complete ? dec() : img.addEventListener('load', dec, { once: true, signal });
    }
  }

  // Progreso suavizado (lerp independiente de FPS) y muelle del raton.
  let obj = 0, p = 0, anchoM = 0, altoM = 0, visible = false;
  const raton = { x: 0, y: 0, tx: 0, ty: 0, vx: 0, vy: 0 };
  let ultimo = 0, raf = 0;
  let tPortada = '', tFinal = '', tMundo = '', tPiso = '';
  const sPortada = { el: portada, d: true }, sFinal = { el: final, d: true };

  // Devuelve true si aun hay movimiento (si no, el bucle se duerme).
  function pintar(dt) {
    const e = 1 - Math.exp(-dt * (tactil ? 14 : 8));
    p += (obj - p) * e;
    if (Math.abs(obj - p) < 1e-5) p = obj;
    let muelle = false;
    if (!tactil) {
      for (const k of ['x', 'y']) {
        const f = 90 * (raton['t' + k] - raton[k]) - 14 * raton['v' + k];
        raton['v' + k] += f * dt;
        raton[k] += raton['v' + k] * dt;
        if (Math.abs(raton['t' + k] - raton[k]) < 1e-4 && Math.abs(raton['v' + k]) < 1e-3) { raton[k] = raton['t' + k]; raton['v' + k] = 0; }
        else muelle = true;
      }
    }

    const a = ease(lim(p / A));
    const c = ease(lim((p - C) / (E - C)));
    const u = lim((p - A) / (C - A));
    const cam = camara(u);

    // camara: balanceo hacia el banner
    let sx = 0, rz = 0;
    for (const b of banners) {
      const w = 1 - suave(lim((Math.abs(cam - (PASO * b.i - D)) - 250) / 1250));
      sx += w * b.lado * off * cw * 0.62;
      rz += w * -b.lado * 0.7;
    }
    const rot = (tactil ? '' : `rotateX(${(-raton.y * 0.7).toFixed(3)}deg) rotateY(${(raton.x * 1.5).toFixed(3)}deg) `) + `rotateZ(${rz.toFixed(3)}deg) translate3d(${(-sx).toFixed(2)}px,0,`;
    const m = rot + `${cam.toFixed(2)}px)`;
    if (m !== tMundo) { mundo.style.transform = m; tMundo = m; }
    // suelo: misma camara, pero avanza solo cam % PASO (el patron se repite cada PASO)
    const mp = rot + `${(cam % PASO).toFixed(2)}px)`;
    if (mp !== tPiso) { piso.style.transform = mp; tPiso = mp; }

    const tp = `rotateX(${(a * 84).toFixed(3)}deg)`;
    if (tp !== tPortada) {
      portada.style.transform = tp; tPortada = tp;
      portada.style.pointerEvents = a > 0.15 ? 'none' : '';
    }
    if (tactil) mostrar(sPortada, !(a >= 1 && cam > 1900));
    const tf = `translate3d(0,0,-${FIN}px) rotateX(${((1 - c) * 84).toFixed(3)}deg)`;
    if (tf !== tFinal) {
      final.style.transform = tf; tFinal = tf;
      final.style.pointerEvents = c < 0.9 ? 'none' : '';
    }

    const lf = lejos(FIN - cam);
    const of = lf.toFixed(3);
    if (of !== finalO) { finalO = of; final.style.opacity = of; }
    mostrar(sFinal, lf > 0);
    if (!fotosFinal.cargado && FIN - cam < PASO * 3) adelantar(fotosFinal);
    for (const ob of objs) {
      const rel = -ob.z - cam;
      const o = rel < -800 ? 0 : lejos(rel);
      if (Math.abs(o - ob.o) > 0.004 || (o === 0) !== (ob.o === 0)) { ob.o = o; ob.el.style.opacity = o.toFixed(3); mostrar(ob, o > 0); }
    }
    const r0 = D - 120;
    for (const b of banners) {
      const rel = PASO * b.i - cam;
      if (!b.cargado && rel < PASO * 2.2) adelantar(b);
      const o = lejos(rel) * lim((rel - (r0 - 240)) / 240);
      if (Math.abs(o - b.o) > 0.004 || (o === 0) !== (b.o === 0)) {
        b.o = o; b.el.style.opacity = o.toFixed(3);
        if (tactil) mostrar(b, o > 0);
      }
      const vis = rel > r0 - 240;
      const pe = vis && o > 0.6;
      if (pe !== b.pe) { b.pe = pe; b.el.style.pointerEvents = pe ? '' : 'none'; }
    }
    return muelle || p !== obj;
  }

  function bucle(t) {
    const dt = Math.min((t - ultimo) / 1000, 1 / 15);
    ultimo = t;
    obj = lim((scrollY - top) / rango);
    raf = pintar(dt) ? requestAnimationFrame(bucle) : 0;
  }
  function despertar() {
    if (raf || !visible || document.hidden) return;
    ultimo = performance.now();
    raf = requestAnimationFrame(bucle);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else despertar(); }, { signal });
  addEventListener('scroll', despertar, { passive: true, signal });

  // La escena solo "vuela" (will-change) mientras esta en pantalla; fuera, el bucle duerme.
  const io = new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    escena.classList.toggle('volando', visible);
    if (visible) { p = obj = lim((scrollY - top) / rango); despertar(); }
    else { cancelAnimationFrame(raf); raf = 0; }
  }, { rootMargin: '200px 0px' });
  io.observe(vuelo);

  addEventListener('pointermove', (ev) => {
    if (ev.pointerType !== 'mouse') return;
    raton.tx = (ev.clientX / innerWidth - 0.5) * 2;
    raton.ty = (ev.clientY / innerHeight - 0.5) * 2;
    despertar();
  }, { passive: true, signal });

  // Foco por teclado: llevar el scroll al progreso donde el banner esta de frente.
  const irA = (prog) => {
    const y = top + prog * rango;
    scrollTo({ top: y, behavior: 'instant' });
    requestAnimationFrame(() => scrollTo({ top: y, behavior: 'instant' }));
  };
  banners.forEach((b, k) => b.el.addEventListener('focusin', () => irA(A + (C - A) * U[k]), { signal }));
  portada.addEventListener('focusin', () => irA(0), { signal });

  medir();
  addEventListener('resize', () => {
    // barra del navegador en movil: si solo cambia la altura poco, no re-medir
    if ((tactil || mq.matches) && innerWidth === anchoM && Math.abs(innerHeight - altoM) < 140) return;
    medir(); despertar();
  }, { signal });
  addEventListener('load', () => { medir(); despertar(); }, { signal });
  p = obj = lim((scrollY - top) / rango);

  return () => {
    ac.abort();
    io.disconnect();
    cancelAnimationFrame(raf);
    raf = 0;
    escena.classList.remove('volando');
    // deja los nodos limpios por si React los reutiliza (doble montaje)
    for (const el of [mundo, piso, portada, final, ...todos, ...banners.map((b) => b.el)]) {
      el.style.transform = el.style.opacity = el.style.display = el.style.pointerEvents = '';
    }
  };
}
