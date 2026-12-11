import { foto } from '../datos.js';

/* iniciar(main): motor imperativo. Solo AÑADE nodos propios (marcos, canvas, svg) y atributos; la limpieza los quita y deja el DOM como lo dejó React. */
export function iniciar(main) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  const ac = new AbortController(), signal = ac.signal, on = { signal };
  const creados = [], figs = [];
  const mob = matchMedia('(max-width: 759px)').matches;
  const arts = [...main.querySelectorAll('.anio')].map((el) => ({ el }));
  const side = main.querySelector('.anios');
  const links = [...side.querySelectorAll('a')];
  const cierre = main.querySelector('.cierre');
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const sm = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
  const ease = (t) => 1 - Math.pow(1 - t, 2.6); // llega con inercia y se detiene seco
  const io = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const rng = (a) => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const PAL = { rosa: '#EEAEB4', azul: '#3F6078', salvia: '#C2CAC4', coral: '#D17279', blanco: '#fff' };
  const KEYS = Object.keys(PAL);
  const NOMBRES = ['Lupe', 'Toño', 'Meche', 'Beto', 'Chayo', 'Nacho', 'Queta', 'Rafa'];
  const CFG = { 1: [3, 3, .8], 2: [4, 3, 1.33], 3: [4, 3, 2.9], 4: [3, 3, 1], 5: [3, 4, .72], 6: [4, 3, 1.25] };
  const PATH = 'M0 0L0 17.5 4.4 13.6 7.3 20.6 10.2 19.4 7.4 12.6 13 12.4Z';
  const DEP = .07, ARM = .62;
  let W = innerWidth, VH = innerHeight;

  main.classList.add('build');
  const defs = document.createElement('div');
  defs.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="cur" viewBox="-1 -1 15 23"><path d="${PATH}"/></symbol></svg>`;
  const svg = defs.firstChild; main.prepend(svg); creados.push(svg);

  /* ---------- Construcción de cada año ---------- */
  arts.forEach((a, idx) => {
    const art = a.el;
    const anio = art.dataset.anio, key = art.dataset.bg;
    const titulo = art.querySelector('.t').textContent, resumen = art.querySelector('p').textContent;
    const [c0, r0, ar0] = CFG[art.dataset.l];
    const cols = mob ? 2 : c0, rows = mob ? 3 : r0, ar = mob ? .95 : ar0, IW = mob ? 800 : 1600;
    const url = a.url = foto(art.dataset.foto, IW, Math.round(IW / ar));
    art.querySelectorAll('figure').forEach((f) => { const im = f.querySelector('img'); if (im) { f.setAttribute('role', 'img'); f.setAttribute('aria-label', im.alt); figs.push(f); } });
    let tiles = '';
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const rad = mob ? '0' : [r === 0 && c === 0, r === 0 && c === cols - 1, r === rows - 1 && c === cols - 1, r === rows - 1 && c === 0].map((q) => (q ? '4px' : '0')).join(' ');
      tiles += `<span class="pz t" style="background-position:${c / (cols - 1) * 100}% ${r / (rows - 1) * 100}%${mob ? '' : ';border-radius:' + rad}"></span>`;
    }
    const hueco = mob ? '' : '<svg class="hueco"><rect/></svg>';
    const m = document.createElement('div');
    m.className = `marco bg-${key} l${art.dataset.l}`;
    m.setAttribute('aria-hidden', 'true');
    m.innerHTML = `<div class="txt"><div class="ano">${hueco}${[...anio].map((d) => `<span class="pz">${d}</span>`).join('')}</div>
      <div class="bloque"><div class="tit">${titulo.split(' ').map((w) => `<span class="pz">${w}</span>`).join('')}</div>
      <p class="res pz">${resumen}</p></div></div>
      <div class="foto" style="--c:${cols};--r:${rows};--ar:${ar};--img:url(${url})">${hueco}${tiles}</div>`;
    art.prepend(m); creados.push(m);
    const els = [...m.querySelectorAll('.pz')], n = els.length, rnd = rng(+anio);
    const orden = els.map((_, i) => i).sort(() => rnd() - .5);
    a.hu = [...m.querySelectorAll('.hueco')];
    a.m = m; a.on = false; a.arm = false; m.classList.add('fuera');
    a.pcs = els.map((el, i) => {
      const k = orden[i];
      let s = clamp(.62 * Math.pow(k / (n - 1), 1.3) + (rnd() - .5) * .05), d = .2 + rnd() * .14;
      const e = Math.min(.93, s + d); if (e - s < .14) s = e - .14;
      const c = mob && i % 2 ? null : document.createElement('div');
      const kc = KEYS[(i + idx) % 5], lab = i % 3 === 0 ? NOMBRES[(idx * 2 + i / 3) % NOMBRES.length] : '';
      const sk = kc === 'azul' ? '#fff' : 'var(--tinta)';
      if (c) {
        c.className = 'cur';
        c.style.cssText = `--c:var(--${kc});--s:${sk};--tl:${kc === 'azul' ? '#fff' : 'var(--tinta)'}`;
        c.innerHTML = `<svg viewBox="-1 -1 15 23"><use href="#cur"/></svg>${lab ? `<b>${lab}</b>` : ''}`;
        m.appendChild(c);
      }
      return { el, c, s: Math.max(0, s), e, ang: rnd() * 6.283, rot: (rnd() < .5 ? -1 : 1) * (18 + rnd() * 60), camp: (rnd() < .5 ? -1 : 1) * (.14 + rnd() * .16),
        fx: .55 + rnd() * .4, fy: .55 + rnd() * .4, side: rnd() < .5, ry: .12 + rnd() * .76, sg: rnd() < .5 ? -1 : 1, lt: -1, ld: -1, cv: 0 };
    });
  });

  /* ---------- Medidas (solo en resize) ---------- */
  let tops = [], hs = [], cTop = 0, fTop = 1e9;
  function medir() {
    W = innerWidth; VH = innerHeight;
    arts.forEach((a) => a.pcs.forEach((p) => { p.el.style.transform = ''; }));
    arts.forEach((a, ai) => {
      tops[ai] = a.el.getBoundingClientRect().top + scrollY; hs[ai] = a.el.offsetHeight;
      const M = a.m.getBoundingClientRect(), w = M.width, h = M.height, R0 = Math.hypot(w, h) / 2 + 160;
      for (const p of a.pcs) {
        const r = p.el.getBoundingClientRect();
        p.cx = r.left - M.left + r.width / 2; p.cy = r.top - M.top + r.height / 2;
        const sx = w / 2 + Math.cos(p.ang) * R0 - p.cx, sy = h / 2 + Math.sin(p.ang) * R0 - p.cy, len = Math.hypot(sx, sy) || 1;
        p.sx = sx; p.sy = sy; p.nx = -sy / len * p.camp * len; p.ny = sx / len * p.camp * len;
        p.ox = (p.fx - .5) * r.width; p.oy = (p.fy - .5) * r.height;
        p.kx = p.cx + p.ox; p.ky = p.cy + p.oy;
        p.vx = (p.side ? w - 36 : 12) - p.kx; p.vy = p.ry * h - p.ky;
        p.lt = p.ld = -1;
      }
    });
    cTop = cierre.getBoundingClientRect().top + scrollY; fTop = document.querySelector('.pie').getBoundingClientRect().top + scrollY;
    canvas(VH); dirty = true;
    boids.forEach((b) => { b.hx = b.left ? (mob ? 1 : 6) + b.hr * (mob ? 1 : 26) : W - (mob ? 18 : 30) - b.hr * (mob ? 1 : 26); });
  }

  function actualizar(a, b) {
    const bb = Math.min(b, 1);
    for (const p of a.pcs) {
      const t = clamp((bb - p.s) / (p.e - p.s)), td = clamp((b - p.e) / DEP);
      if (t === p.lt && td === p.ld) continue;
      p.lt = t; p.ld = td;
      const k = 1 - ease(t), off = Math.sin(Math.PI * t), dx = p.sx * k + p.nx * off * k * 1.0, dy = p.sy * k + p.ny * off * k * 1.0, rot = p.rot * k;
      p.el.style.transform = t >= 1 ? 'none' : `translate3d(${dx.toFixed(1)}px,${dy.toFixed(1)}px,0) rotate(${rot.toFixed(1)}deg)`;
      if (!p.c) continue;
      const rr = rot * Math.PI / 180, cs = Math.cos(rr), sn = Math.sin(rr);
      let X = p.cx + dx + p.ox * cs - p.oy * sn, Y = p.cy + dy + p.ox * sn + p.oy * cs, op = t > 0 ? 1 : 0, tilt = 6 * Math.sin(t * 9 + p.s * 20);
      if (td > 0) {
        const e2 = io(td), arc = Math.sin(Math.PI * td) * .22 * p.sg;
        X = p.kx + p.vx * e2 - p.vy * arc; Y = p.ky + p.vy * e2 + p.vx * arc;
        op = 1 - sm((td - .5) / .5); tilt = -20 * td;
      }
      p.c.style.transform = `translate3d(${X.toFixed(1)}px,${Y.toFixed(1)}px,0) rotate(${tilt.toFixed(1)}deg)`;
      p.c.style.opacity = op;
      const v = op > 0 ? 1 : 0;
      if (v !== p.cv) { p.cv = v; p.c.style.visibility = v ? 'visible' : 'hidden'; }
    }
    const hv = (1 - sm((bb - .7) / .3)).toFixed(2);
    if (a.hu.length && a.hv !== hv) { a.hv = hv; a.hu.forEach((h) => { h.style.opacity = hv * .7; }); }
  }

  /* ---------- Enjambre de ambiente (canvas con sprites) ---------- */
  const cv = document.createElement('canvas');
  cv.className = 'swarm'; cv.setAttribute('aria-hidden', 'true'); main.appendChild(cv); creados.push(cv);
  const ctx = cv.getContext('2d'), path = new Path2D(PATH), dpr = () => (mob ? 1.25 : Math.min(devicePixelRatio || 1, 2));
  const N = mob ? 12 : 40, rb = rng(7), SW = 21, SH = 31, FONT = "700 12px 'Hanken Grotesk', sans-serif";
  const boids = Array.from({ length: N }, (_, i) => ({
    i, x: rb() * W, y: rb() * VH, vx: 0, vy: 0, ph: rb() * 6.283, k: KEYS[i % 5], chase: i % 3 === 0, left: i % 2 === 0, hr: rb(), hy: rb() * VH, hx: 0,
    al: 1, lab: i % 5 === 0 ? NOMBRES[(i / 5 + 3) % NOMBRES.length] : '', rr: .7 + rb() * .6, rx: 0, ry: 0, rw: 0, rh: 0, ls: null, lw: 0
  }));
  const spr = {};
  let cvH = 0, cvOn = true, lastLab = null, sd = 0;
  function sprites(d) {
    sd = d;
    for (const k of KEYS) {
      const c = document.createElement('canvas'); c.width = Math.ceil(SW * d); c.height = Math.ceil(SH * d);
      const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 2 * d, 2 * d); x.scale(1.3, 1.3);
      x.lineWidth = 1.4; x.lineJoin = 'round'; x.fillStyle = PAL[k]; x.strokeStyle = k === 'azul' ? '#fff' : '#14232F'; x.fill(path); x.stroke(path);
      spr[k] = c;
    }
    for (const b of boids) if (b.lab) {
      const m = ctx.measureText ? (ctx.font = FONT, ctx.measureText(b.lab).width) : 40, w = m + 20;
      const c = document.createElement('canvas'); c.width = Math.ceil((w + 2) * d); c.height = Math.ceil(22 * d);
      const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0);
      x.lineWidth = 1.4; x.font = FONT; x.textBaseline = 'middle'; x.fillStyle = PAL[b.k]; x.strokeStyle = b.k === 'azul' ? '#fff' : '#14232F';
      x.beginPath(); x.roundRect(1, 1, w, 20, 10); x.fill(); x.stroke();
      x.fillStyle = b.k === 'azul' ? '#fff' : '#14232F'; x.fillText(b.lab, 11, 11.5);
      b.ls = c; b.lw = w;
    }
  }
  function canvas(h) {
    const d = dpr(); cvH = h;
    cv.width = Math.round(W * d); cv.height = Math.round(h * d); cv.style.width = W + 'px'; cv.style.height = h + 'px';
    boids.forEach((b) => { b.rw = 0; }); lastLab = null; sprites(d);
  }
  let mx = -9999, my = -9999;
  addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; wake(); }, { passive: true, signal });
  document.addEventListener('pointerleave', () => { mx = my = -9999; }, on);

  function enjambre(dt, t, work, introF, boost, vis) {
    let cx = 0, cy = 0, en = 0, quiet = work < .05;
    for (const b of boids) { cx += b.x; cy += b.y; }
    cx /= N; cy /= N;
    const m0 = Math.min(W, VH) * .27, f = introF;
    const tx = W * (.5 + (mob ? 0 : .3) * f), ty = VH * (mob ? .52 + .25 * f : .52 + .03 * f);
    const RX = m0 * 1.4 + f * (mob ? W * .38 - m0 * 1.4 : W * .1 - m0 * 1.4), RY = m0 + f * (mob ? VH * .07 - m0 : VH * .3 - m0), max = 170 * boost * (1 + .9 * (1 - work));
    for (const b of boids) {
      let ax = (cx - b.x) * .35 * work, ay = (cy - b.y) * .35 * work;
      for (const o of boids) {
        if (o === b) continue;
        const dx = b.x - o.x, dy = b.y - o.y, d = Math.hypot(dx, dy);
        if (d < 64 && d > .01) { ax += dx / d * (64 - d) * 14; ay += dy / d * (64 - d) * 14; }
      }
      const ox = tx + Math.cos(b.ph + t * .5) * RX * b.rr, oy = ty + Math.sin(b.ph + t * .5) * RY * b.rr;
      const gx = ox + (b.hx - ox) * (1 - work), gy = oy + (b.hy - oy) * (1 - work);
      const g = 1.7 + 2.6 * (1 - work); ax += (gx - b.x) * g; ay += (gy - b.y) * g;
      const mdx = mx - b.x, mdy = my - b.y, dm = Math.hypot(mdx, mdy);
      if (work < .5) { /* lectura: sin ratón */ } else if (b.chase && dm < 420 && dm > 24) { ax += mdx * 2.2; ay += mdy * 2.2; }
      else if (!b.chase && dm < 160 && dm > .01) { ax -= mdx / dm * (160 - dm) * 34; ay -= mdy / dm * (160 - dm) * 34; }
      b.vx += ax * dt; b.vy += ay * dt;
      const tg = (vis < 0 ? 0 : b.i < vis) ? 1 : 0;
      b.al += (tg - b.al) * Math.min(1, dt / .25);
      if (Math.abs(tg - b.al) > .01) quiet = false;
      const dr = 1 - Math.min(1, 2.2 * dt); b.vx *= dr; b.vy *= dr;
      const sp = Math.hypot(b.vx, b.vy); if (sp > max) { b.vx *= max / sp; b.vy *= max / sp; }
      en += sp * sp;
      b.x = clamp(b.x + b.vx * dt, 1, W - 1); b.y = clamp(b.y + b.vy * dt, mob ? 6 + (VH * .56 - 6) * f * f : 6, VH - 6);
    }
    return quiet && en < 25 * N;
  }
  function dibujar(lab) {
    const d = sd;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    for (const b of boids) if (b.rw) { ctx.clearRect(b.rx, b.ry, b.rw, b.rh); b.rw = 0; }
    let any = false;
    for (const b of boids) {
      const al = b.al; if (al < .02) continue;
      any = true;
      if (!cvOn) { cv.style.display = ''; cvOn = true; }
      const wl = lab && b.ls, a = clamp(b.vx / 220, -1, 1) * .35, c = Math.cos(a), s = Math.sin(a);
      ctx.globalAlpha = al;
      ctx.setTransform(d * c, d * s, -d * s, d * c, d * b.x, d * b.y); ctx.drawImage(spr[b.k], -2, -2, SW, SH);
      if (wl) { ctx.setTransform(d, 0, 0, d, 0, 0); ctx.drawImage(b.ls, b.x + 14, b.y + 17, b.lw + 2, 22); }
      b.rx = Math.floor(b.x - 33); b.ry = Math.floor(b.y - 33); b.rw = Math.ceil(wl ? Math.max(66, 50 + b.lw) : 66) + 2; b.rh = wl ? 76 : 68;
    }
    ctx.globalAlpha = 1;
    if (!any && cvOn) { cv.style.display = 'none'; cvOn = false; }
  }

  /* ---------- Bucle (se duerme si nada cambia) ---------- */
  let last = performance.now(), ly = scrollY, sv = 0, raf = 0, act = -2, tt = 0, ai = -1, work = 1, inside = false, onSide = false, dirty = true, lastIn = last;
  const pre = new Set();
  function precargar(i) {
    if (pre.has(i)) return; pre.add(i);
    const im = new Image(); im.decoding = 'async'; im.src = arts[i].url; im.decode?.().catch(() => {});
  }
  function frame(now) {
    raf = 0;
    const dt = Math.min((now - last) / 1000, 1 / 15); last = now; tt += dt;
    const y = scrollY, moved = y !== ly;
    sv += (Math.abs(y - ly) / Math.max(dt, .001) - sv) * Math.min(1, dt * 6); ly = y;
    if (moved || dirty) {
      dirty = false; ai = -1;
      let bAct = 0;
      arts.forEach((a, i) => {
        const top = tops[i], H = hs[i];
        if (top - y <= VH * .5) ai = i;
        if (top - y < VH * 2.5 && top + H - y > 0) precargar(i);
        const on = top - y < VH * 1.2 && top + H - y > -VH * .2;
        if (on !== a.on) { a.on = on; a.m.classList.toggle('fuera', !on); }
        let arm = false;
        if (on) {
          const b = (VH * .5 - (top - y)) / (H - VH * .5) / ARM;
          actualizar(a, b); arm = b < 1;
          if (i === ai) bAct = b;
        }
        if (arm !== a.arm) { a.arm = arm; a.m.classList.toggle('armando', arm); }
      });
      work = 1;
      if (ai >= 0 && y + VH * .5 < tops[ai] + hs[ai]) work = 1 - sm((bAct - .85) / .12);
      else if (ai === arts.length - 1 && y + VH * .5 >= cTop - VH * .5) work = 0;
      inside = ai >= 0 && y + VH * .5 < cTop;
      if (ai !== act) {
        act = ai; links.forEach((l, i) => (i === ai ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current')));
      }
      if (inside !== onSide) { onSide = inside; side.classList.toggle('on', inside); }
    }
    const vis = y + VH > fTop + 40 ? 0 : work < .5 ? 6 : N, lab = work > .5;
    let quiet = false;
    const gone = y + VH > fTop + 40 && boids.every((b) => b.al < .02);
    if (!gone) {
      quiet = enjambre(dt, tt, work, 1 - sm(y / (VH * .9)), 1 + Math.min(sv / 900, 2.2), vis > 0 ? vis : -1);
      if (!(quiet && lab === lastLab && cvOn)) { dibujar(lab); lastLab = lab; }
    } else if (cvOn) dibujar(lab);
    if (moved || sv > 1 || !(gone || quiet || (mob && now - lastIn > 2200))) raf = requestAnimationFrame(frame);
  }
  function wake() {
    lastIn = performance.now();
    if (!raf && !document.hidden) { last = lastIn; raf = requestAnimationFrame(frame); }
  }
  function arrancar() { cancelAnimationFrame(raf); raf = 0; wake(); }
  document.addEventListener('visibilitychange', arrancar, on);
  addEventListener('scroll', wake, { passive: true, signal });

  /* ---------- Navegación lateral ---------- */
  const destino = (i) => tops[i] - VH * .5 + ARM * 1.2 * (hs[i] - VH * .5);
  links.forEach((l, i) => l.addEventListener('click', (e) => { e.preventDefault(); scrollTo({ top: destino(i), behavior: 'smooth' }); }, on));

  let rq = 0;
  addEventListener('resize', () => {
    cancelAnimationFrame(rq);
    rq = requestAnimationFrame(() => {
      if (mob && innerWidth === W && Math.abs(innerHeight - VH) < 140) { VH = innerHeight; if (VH > cvH) canvas(VH); dirty = true; } // barra del navegador: sin medir()
      else medir();
      wake();
    });
  }, on);
  medir();
  document.fonts?.ready.then(() => { if (!signal.aborted) { medir(); wake(); } });
  const alCargar = (fn) => (document.readyState === 'complete' ? fn() : addEventListener('load', fn, { once: true, signal }));
  alCargar(() => { medir(); wake(); });
  const h = arts.findIndex((a) => '#' + a.el.id === location.hash);
  if (h >= 0) alCargar(() => scrollTo({ top: destino(h), behavior: 'instant' }));
  arrancar();

  return () => {
    ac.abort(); cancelAnimationFrame(raf); cancelAnimationFrame(rq); raf = rq = 0;
    creados.forEach((n) => n.remove());
    figs.forEach((f) => { f.removeAttribute('role'); f.removeAttribute('aria-label'); });
    links.forEach((l) => l.removeAttribute('aria-current'));
    side.classList.remove('on'); main.classList.remove('build');
    cv.width = cv.height = 0;
  };
}
