import { productos } from '../datos.js';

const pMin = Math.min(...productos.map(p => p.peso)), pMax = Math.max(...productos.map(p => p.peso));
const masa = p => 0.5 + (p - pMin) / (pMax - pMin) * 3.5;
const lim = (v, a, b) => Math.max(a, Math.min(b, v));

// raiz: <section class="catalogo"> con la rejilla de tarjetas (render de React).
// Devuelve { filtrar(ids), limpiar }. React no gestiona hidden/transform/zIndex/clase .mov de las tarjetas.
export function iniciar(raiz) {
  const ac = new AbortController(), { signal } = ac;
  const sinMov = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tactil = matchMedia('(pointer: coarse), (hover: none)').matches;
  const movil = tactil || matchMedia('(max-width: 899px)').matches;
  const rejilla = raiz.querySelector('.rejilla');
  const porEl = new Map();

  const cuerpos = [...rejilla.children].map(el => {
    const p = productos.find(q => q.id === +el.dataset.id);
    const c = { p, el, m: masa(p.peso), vis: true, act: false, x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0, hx: 0, hy: 0, w: 0, h: 0, drag: false, foco: false, mov: false, z: false, sh: tactil ? null : el.querySelector('.sombra'), lift: 0 };
    porEl.set(el, c);
    return c;
  });
  let vis = [];
  let last = 0, raf = 0, gx = 0, gy = 0, docW = 0, ultW = '';

  /* ---------- Filtros ---------- */
  // ids: Set con los id de producto visibles
  function filtrar(ids) {
    const antes = new Map(vis.map(c => [c, [c.hx + c.x, c.hy + c.y]]));
    cuerpos.forEach(c => { c.vis = ids.has(c.p.id); c.el.hidden = !c.vis; });
    vis = cuerpos.filter(c => c.vis);
    medir();
    let nv = 0;
    vis.forEach((c, i) => {
      const o = antes.get(c);
      if (!sinMov) {
        const top = gy + c.hy, enPantalla = top < scrollY + innerHeight && top + c.h > scrollY;
        if (movil && !enPantalla) return;
        if (o) { c.x = o[0] - c.hx; c.y = o[1] - c.hy; }
        else { c.ent = true; c.x = 0; c.y = movil ? -140 - (nv++) * 8 : -260 - i * 12; c.vx = c.vy = c.vr = 0; c.r = (Math.random() - .5) * 16; c.el.animate({ opacity: [0, 1] }, { duration: 320, easing: 'ease-out' }); }
      }
    });
    cuerpos.forEach(c => { if (!c.vis) { c.x = c.y = c.r = c.vx = c.vy = c.vr = 0; c.act = false; reposo(c); } });
    wake();
  }

  /* ---------- Física ---------- */
  const ancho = () => document.documentElement.clientWidth + ':' + (vis[0] ? vis[0].el.offsetWidth : 0);
  function medir() {
    const r = rejilla.getBoundingClientRect();
    gx = r.left + scrollX; gy = r.top + scrollY; docW = document.documentElement.clientWidth;
    vis.forEach(c => { c.hx = c.el.offsetLeft; c.hy = c.el.offsetTop; c.w = c.el.offsetWidth; c.h = c.el.offsetHeight; });
    ultW = ancho();
  }
  const cur = { x: 0, y: 0, vx: 0, vy: 0, t: 0, on: false, blocked: false };
  let drag = null;

  function reposo(c) {
    c.el.style.transform = '';
    if (c.z) { c.el.style.zIndex = ''; c.z = false; }
    if (c.sh && c.lift) { c.sh.style.opacity = 0; c.lift = 0; }
    if (c.mov) { c.mov = false; c.el.classList.remove('mov'); }
  }

  function wake() {
    if (sinMov || raf || document.hidden || signal.aborted) return;
    last = performance.now(); raf = requestAnimationFrame(frame);
  }

  // Golpe fuerte desde (px,py) hacia fuera + onda a las vecinas
  function golpe(c, px, py) {
    vis.forEach(o => {
      const cx = o.hx + o.x + o.w / 2, cy = o.hy + o.y + o.h / 2;
      let dx = cx - px, dy = cy - py, d = Math.hypot(dx, dy);
      if (d < 1) { dx = 0; dy = -1; d = 1; }
      dx /= d; dy /= d;
      const J = (o === c ? 1100 : 1000 * Math.exp(-d / 330)) / (o.m * Math.max(1, o.m / 1.5));
      o.vx += dx * J; o.vy += dy * J - (o === c ? 120 : 0);
      o.vr += (o === c ? (px - cx) / (o.w / 2) : dx) * J * .12;
    });
    wake();
  }

  function empuje(c, dt) {
    const x0 = c.hx + c.x, y0 = c.hy + c.y;
    const qx = lim(cur.x, x0, x0 + c.w), qy = lim(cur.y, y0, y0 + c.h);
    if (Math.hypot(cur.x - qx, cur.y - qy) > 60) return;
    const s = Math.hypot(cur.vx, cur.vy), ux = cur.vx / s, uy = cur.vy / s;
    if (c.vx * ux + c.vy * uy > Math.min(s * 1.1, 2600)) return; // nunca más rápida que el cursor
    const k = Math.min(s, 2600) * 11 * dt / (c.m ** 1.8 * Math.max(1, c.m / 1.5)), Jx = ux * k, Jy = uy * k;
    c.vx += Jx; c.vy += Jy;
    c.vr += ((qx - x0 - c.w / 2) * Jy - (qy - y0 - c.h / 2) * Jx) / (c.w / 2) * .35;
  }

  function choques() {
    for (let i = 0; i < vis.length; i++) for (let j = i + 1; j < vis.length; j++) {
      const a = vis[i], b = vis[j];
      if ((!a.act && !b.act) || a.ent || b.ent) continue;
      const ax = a.hx + a.x, ay = a.hy + a.y, bx = b.hx + b.x, by = b.hy + b.y;
      const ox = Math.min(ax + a.w, bx + b.w) - Math.max(ax, bx), oy = Math.min(ay + a.h, by + b.h) - Math.max(ay, by);
      if (ox <= 0 || oy <= 0) continue;
      const horiz = ox < oy, o = Math.min(horiz ? ox : oy, 40);
      const n = horiz ? Math.sign(bx + b.w / 2 - ax - a.w / 2) || 1 : Math.sign(by + b.h / 2 - ay - a.h / 2) || 1;
      const ia = a.drag ? 0 : 1 / a.m, ib = b.drag ? 0 : 1 / b.m, t = ia + ib;
      if (!t) continue;
      if (horiz) { a.x -= n * o * ia / t; b.x += n * o * ib / t; } else { a.y -= n * o * ia / t; b.y += n * o * ib / t; }
      const vn = ((horiz ? b.vx - a.vx : b.vy - a.vy)) * n;
      if (vn < 0) {
        const j2 = -(1.45) * vn / t;
        if (horiz) { a.vx -= j2 * ia * n; b.vx += j2 * ib * n; } else { a.vy -= j2 * ia * n; b.vy += j2 * ib * n; }
        a.vr -= j2 * ia * .04 * n; b.vr += j2 * ib * .04 * n;
        a.act = b.act = true;
      }
    }
  }

  let vivo = false;
  function paso(dt) {
    const empujar = cur.on && !cur.blocked && !drag?.moved && Math.hypot(cur.vx, cur.vy) > 250;
    let alg = false;
    for (const c of vis) {
      if (empujar && !c.foco && !c.drag) empuje(c, dt);
      const w0 = 7 * c.m ** -.3 * (c.foco ? 1.8 : 1), z = 2 * (.35 + .25 * (c.m - .5) / 3.5) * w0;
      if (c.drag) {
        drag.vx *= .9; drag.vy *= .9;
        c.vr += (-64 * (c.r - lim(drag.vx * .012, -14, 14)) - 16 * c.vr) * dt;
        c.r += c.vr * dt;
      } else {
        c.vx += (-w0 * w0 * c.x - z * c.vx) * dt; c.vy += (-w0 * w0 * c.y - z * c.vy) * dt;
        c.vr += (-w0 * w0 * c.r - z * c.vr) * dt;
        c.vx = lim(c.vx, -3000, 3000); c.vy = lim(c.vy, -3000, 3000);
        c.x += c.vx * dt; c.y += c.vy * dt; c.r += c.vr * dt;
        const mn = -(gx + c.hx), mx = docW - gx - c.hx - c.w;
        if (c.x < mn) { c.x = mn; c.vx = Math.abs(c.vx) * .4; } else if (c.x > mx) { c.x = mx; c.vx = -Math.abs(c.vx) * .4; }
      }
      if (Math.abs(c.r) > 25) { c.r = lim(c.r, -25, 25); c.vr = 0; }
      const mueve = Math.abs(c.x) + Math.abs(c.y) > .4 || Math.abs(c.vx) + Math.abs(c.vy) > 5 || Math.abs(c.r) > .1 || Math.abs(c.vr) > 2;
      if (c.ent && c.y > -4) c.ent = false;
      if (mueve) c.act = true;
      else if (!c.drag && c.act) { c.x = c.y = c.r = c.vx = c.vy = c.vr = 0; c.act = false; reposo(c); }
      if (c.act) alg = true;
      if (c.act && (mueve || c.drag)) vivo = vivo || mueve;
    }
    if (alg) choques();
  }

  function frame(t) {
    raf = 0;
    const dt = Math.min((t - last) / 1000, 1 / 15); last = t;
    if (t - cur.t > 90) cur.vx = cur.vy = 0;
    vivo = false;
    const pasos = Math.max(1, Math.round(dt * 60));
    for (let k = 0; k < pasos; k++) paso(dt / pasos);
    for (const c of vis) if (c.act) {
      if (!c.mov) { c.mov = true; c.el.classList.add('mov'); }
      c.el.style.transform = `translate3d(${c.x.toFixed(2)}px,${c.y.toFixed(2)}px,0) rotate(${c.r.toFixed(2)}deg)`;
      if (!c.z) { c.el.style.zIndex = 2; c.z = true; }
      if (c.sh) {
        const l = Math.round(Math.min(1, (Math.abs(c.vx) + Math.abs(c.vy) + Math.abs(c.x) + Math.abs(c.y)) / 500) * 50) / 50;
        if (l !== c.lift) { c.sh.style.opacity = l; c.lift = l; }
      }
    }
    if (vivo) raf = requestAnimationFrame(frame);
  }

  let ro = null;
  if (!sinMov) {
    raiz.addEventListener('pointermove', e => {
      if (drag && e.pointerId === drag.id) {
        const d = drag, c = d.c, dt = (e.timeStamp - d.t) / 1000;
        if (!d.moved && Math.hypot((e.clientX + scrollX) - d.sx, (e.clientY + scrollY) - d.sy) > 6) { d.moved = true; c.drag = true; c.vx = c.vy = 0; }
        if (d.moved) {
          const nx = (e.clientX + scrollX) - gx - d.ox - c.hx, ny = (e.clientY + scrollY) - gy - d.oy - c.hy;
          if (dt > 0) { d.vx += ((nx - c.x) / dt - d.vx) * .5; d.vy += ((ny - c.y) / dt - d.vy) * .5; }
          c.x = lim(nx, -(gx + c.hx), docW - gx - c.hx - c.w); c.y = ny; c.act = true; d.t = e.timeStamp; wake();
        }
        return;
      }
      if (e.pointerType === 'touch') return;
      const dt = (e.timeStamp - cur.t) / 1000, x = (e.clientX + scrollX) - gx, y = (e.clientY + scrollY) - gy;
      if (cur.on && dt > 0 && dt < .1) { cur.vx += ((x - cur.x) / dt - cur.vx) * .5; cur.vy += ((y - cur.y) / dt - cur.vy) * .5; }
      else cur.vx = cur.vy = 0;
      cur.x = x; cur.y = y; cur.t = e.timeStamp; cur.on = true;
      cur.blocked = !!e.target.closest('.ctl');
      if (Math.hypot(cur.vx, cur.vy) > 250) wake();
    }, { signal });
    raiz.addEventListener('pointerleave', () => { cur.on = false; }, { signal });
    raiz.addEventListener('pointerdown', e => {
      const f = e.target.closest('.foto');
      if (!f || e.button > 0) return;
      const c = porEl.get(f.parentElement);
      if (!c) return;
      drag = { c, id: e.pointerId, sx: (e.clientX + scrollX), sy: (e.clientY + scrollY), ox: (e.clientX + scrollX) - gx - c.hx - c.x, oy: (e.clientY + scrollY) - gy - c.hy - c.y, t: e.timeStamp, vx: 0, vy: 0, moved: false };
      f.setPointerCapture(e.pointerId);
    }, { signal });
    const fin = e => {
      if (!drag || e.pointerId !== drag.id) return;
      const { c, moved } = drag;
      c.drag = false;
      if (e.type === 'pointerup') {
        if (moved) { const v = e.timeStamp - drag.t > 80 ? 0 : 1; c.vx = lim(drag.vx * v, -2200, 2200); c.vy = lim(drag.vy * v, -2200, 2200); wake(); }
        else golpe(c, (e.clientX + scrollX) - gx, (e.clientY + scrollY) - gy);
      } else wake();
      drag = null;
    };
    raiz.addEventListener('pointerup', fin, { signal });
    raiz.addEventListener('pointercancel', fin, { signal });
    raiz.addEventListener('focusin', e => { const c = porEl.get(e.target.closest('.tarjeta')); if (c) { c.foco = true; wake(); } }, { signal });
    raiz.addEventListener('focusout', e => { const el = e.target.closest('.tarjeta'), c = porEl.get(el); if (c) { c.foco = el.contains(e.relatedTarget); wake(); } }, { signal });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else wake(); }, { signal });
    const remedir = () => { if (ancho() === ultW) return; medir(); wake(); };
    ro = new ResizeObserver(remedir);
    ro.observe(document.body);
    addEventListener('resize', remedir, { signal });
    document.fonts?.ready.then(() => { if (!signal.aborted) medir(); });
  }

  function limpiar() {
    ac.abort();
    cancelAnimationFrame(raf); raf = 0;
    ro?.disconnect();
    drag = null;
    cuerpos.forEach(c => {
      reposo(c);
      c.el.hidden = false;
      c.el.getAnimations().forEach(a => a.cancel());
    });
    vis = [];
    porEl.clear();
  }

  return { filtrar, limpiar };
}
