import { memo, useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import css from "../css/productos.css?url";
import Foto from "../componentes/Foto";
import { productos, contacto } from "../datos.js";
import { iniciar } from "../efectos/fisica.js";

export const links = () => [{ rel: "stylesheet", href: css }];

export const meta = () => [
  { title: "Productos | Hilván" },
  { name: "description", content: "Catálogo de Hilván: abrigos, camisas, tejidos, pantalones y vestidos, con precio, peso y medidas por talla." },
];

const TIPOS = ["Todos", "Abrigos", "Camisas", "Playeras", "Tejidos", "Pantalones", "Vestidos"];
const COLORES = [...new Set(productos.map((p) => p.color))].sort();
const ROT = { pecho: "Pecho", largo: "Largo", manga: "Manga", ancho: "Ancho", cintura: "Cintura", cadera: "Cadera" };
const SIZES = "(min-width: 1200px) 25vw, (min-width: 900px) 33vw, (min-width: 480px) 50vw, calc(100vw - 64px)";
const VACIO = { tipo: "", color: "", max: 3200, rebajas: false };
const mxn = (n) => n.toLocaleString("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 });
const wa = (p, t) => `https://wa.me/${contacto.whatsapp}?text=${encodeURIComponent(`Hola, quiero pedir: ${p.nombre}, talla ${t}.`)}`;

const desdeURL = (q) => {
  const f = { ...VACIO };
  if (TIPOS.includes(q.get("tipo"))) f.tipo = q.get("tipo") === "Todos" ? "" : q.get("tipo");
  if (COLORES.includes(q.get("color"))) f.color = q.get("color");
  const m = +q.get("max");
  if (m) f.max = Math.min(3200, Math.max(300, m));
  f.rebajas = q.get("rebajas") === "1";
  return f;
};
const aQuery = (f) => {
  const q = new URLSearchParams();
  if (f.tipo) q.set("tipo", f.tipo);
  if (f.color) q.set("color", f.color);
  if (f.max < 3200) q.set("max", f.max);
  if (f.rebajas) q.set("rebajas", "1");
  return q.toString();
};

const Tarjeta = memo(function Tarjeta({ p, prioridad }) {
  const [talla, setTalla] = useState("M");
  return (
    <li className="tarjeta" data-id={p.id}>
      <span className="sombra" aria-hidden="true"></span>
      <span className="ojal" aria-hidden="true"></span>
      <div className="foto">
        <Foto id={p.foto} w={600} h={750} anchos={[400, 640, 800]} sizes={SIZES} alt={p.nombre} prioridad={prioridad} draggable={false} />
      </div>
      <div className="info">
        <h3>{p.nombre}</h3>
        <p className="precio">
          <span>{mxn(p.precio)}</span>
          {p.antes && <s><span className="sr-only">Antes </span>{mxn(p.antes)}</s>}
        </p>
        <p className="peso">Pesa <b>{p.peso.toLocaleString("es-MX")} g</b></p>
        <fieldset className="tallas ctl">
          <legend className="sr-only">Talla de {p.nombre}</legend>
          {["S", "M", "L"].map((t) => (
            <label className="talla" key={t}>
              <input type="radio" name={`talla-${p.id}`} value={t} checked={talla === t} onChange={() => setTalla(t)} />
              <span>{t}</span>
            </label>
          ))}
        </fieldset>
        <dl className="medidas" aria-live="polite">
          {Object.entries(p.medidas[talla]).map(([k, v]) => (
            <div key={k}><dt>{ROT[k]}</dt><dd>{v} cm</dd></div>
          ))}
        </dl>
        <a className="btn ctl" href={wa(p, talla)} target="_blank" rel="noopener">Pedir por WhatsApp</a>
      </div>
    </li>
  );
});

export default function Productos() {
  const [sp] = useSearchParams();
  const [f, setF] = useState(VACIO);
  const [leido, setLeido] = useState(false);
  const fd = useDeferredValue(f);
  const raiz = useRef(null);
  const motor = useRef(null);
  const escrita = useRef(null);
  const clave = sp.toString();

  // La página prerenderizada no conoce la query: se aplica antes de pintar, sin tocar el primer render.
  useLayoutEffect(() => {
    if (clave === escrita.current) return;
    setF(desdeURL(new URLSearchParams(clave)));
    setLeido(true);
  }, [clave]);

  const visibles = useMemo(
    () => productos.filter((p) =>
      (!fd.tipo || p.tipo === fd.tipo) && (!fd.color || p.color === fd.color) && p.precio <= fd.max && (!fd.rebajas || !!p.antes)),
    [fd],
  );

  useEffect(() => {
    motor.current = iniciar(raiz.current);
    return () => { motor.current.limpiar(); motor.current = null; };
  }, []);

  useEffect(() => {
    if (!leido || !motor.current) return;
    motor.current.filtrar(new Set(visibles.map((p) => p.id)));
    const q = aQuery(fd);
    if (q !== new URLSearchParams(location.search).toString()) {
      escrita.current = q;
      history.replaceState(history.state, "", q ? "?" + q : location.pathname);
    }
  }, [leido, visibles, fd]);

  const cambio = (e) => {
    const { name, value, type, checked } = e.target;
    setF((a) => ({ ...a, [name]: type === "checkbox" ? checked : name === "max" ? +value : value }));
  };

  return (
    <main id="main">
      <section className="cab bg-rosa">
        <div className="wrap">
          <h1>Empújalas, pesan</h1>
          <p>Cada prenda se mueve según su peso real.</p>
        </div>
      </section>
      <form className="barra" id="filtros" aria-label="Filtros del catálogo" autoComplete="off" onChange={cambio} onSubmit={(e) => e.preventDefault()}>
        <div className="wrap barra-in">
          <fieldset className="chips" id="chips">
            <legend className="sr-only">Tipo de prenda</legend>
            {TIPOS.map((t, i) => (
              <label className="chip" key={t}>
                <input type="radio" name="tipo" value={i ? t : ""} checked={f.tipo === (i ? t : "")} onChange={() => {}} />
                <span>{t}</span>
              </label>
            ))}
          </fieldset>
          <div className="campos">
            <label className="campo">Color
              <select name="color" value={f.color} onChange={() => {}}>
                <option value="">Todos</option>
                {COLORES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
            <label className="campo">Hasta <output id="maxv" htmlFor="max">{mxn(f.max)}</output>
              <input type="range" id="max" name="max" min="300" max="3200" step="50" value={f.max} onChange={() => {}} />
            </label>
            <label className="check"><input type="checkbox" name="rebajas" value="1" checked={f.rebajas} onChange={() => {}} /><span>Solo rebajas</span></label>
            <p className="cuenta" id="cuenta" aria-live="polite">{visibles.length} {visibles.length === 1 ? "prenda" : "prendas"}</p>
          </div>
        </div>
      </form>
      <section className="catalogo bg-salvia" ref={raiz}>
        <div className="wrap">
          <ul className="rejilla" id="rejilla">
            {productos.map((p, i) => <Tarjeta key={p.id} p={p} prioridad={i === 0} />)}
          </ul>
          <div className="vacio" id="vacio" hidden={visibles.length > 0}>
            <p>Ninguna prenda cumple esos filtros.</p>
            <button className="btn" type="button" id="quitar" onClick={() => setF(VACIO)}>Quitar filtros</button>
          </div>
          <noscript><p className="sin-js">Activa JavaScript para ver el catálogo.</p></noscript>
        </div>
      </section>
    </main>
  );
}
