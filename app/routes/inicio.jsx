import { useEffect, useRef } from "react";
import { Link } from "react-router";
import css from "../css/inicio.css?url";
import Foto from "../componentes/Foto";
import { iniciar } from "../efectos/vuelo";

export const links = () => [{ rel: "stylesheet", href: css }];

export const meta = () => [
  { title: "Hilván | Ropa para probarte con calma" },
  { name: "description", content: "Hilván, tienda de ropa en la Roma Norte. Prendas escogidas una por una, con medidas reales y precios claros." },
];

const objetos = [
  ["o-coral", -31, -14, -250, "120px", "-10deg", "0 0 100 100", "boton"],
  ["o-salvia", 30, 24, -650, "440px", "-14deg", "0 0 400 60", "cinta"],
  ["o-blanco", -35, 10, -2050, "150px", "12deg", "0 0 120 200", "etiqueta"],
  ["o-azul", 29, -22, -2450, "130px", "8deg", "0 0 100 100", "boton"],
  ["o-blanco", -30, 28, -3850, "460px", "10deg", "0 0 400 60", "cinta"],
  ["o-coral", 33, -10, -4250, "160px", "-9deg", "0 0 120 200", "etiqueta"],
  ["o-blanco", -29, 6, -5650, "130px", "0deg", "0 0 100 100", "boton"],
  ["o-azul", 31, 16, -6050, "150px", "14deg", "0 0 120 200", "etiqueta"],
  ["o-salvia", -32, -20, -7450, "440px", "-8deg", "0 0 400 60", "cinta"],
  ["o-coral", 30, 4, -7850, "130px", "6deg", "0 0 100 100", "boton"],
];

const fotosFinal = ["1591047139829-d91aecb6caea", "1591369822096-ffd140ec948f", "1620799140408-edc6dcb6d633", "1539533018447-63fcce2678e3"];

const rebajas = [
  ["rb--grande", "Abrigos", "1539533018447-63fcce2678e3", 1000, 1250, "(max-width: 759px) 100vw, 58vw", "Abrigo camel largo", "Abrigo camel", "$2,990", "$2,490"],
  ["rb--vestido", "Vestidos", "1591369822096-ffd140ec948f", 700, 930, "(max-width: 759px) 78vw, 30vw", "Vestido de mezclilla azul", "Vestido de mezclilla", "$1,290", "$980"],
  ["rb--sudadera", "Tejidos", "1620799140408-edc6dcb6d633", 600, 600, "(max-width: 759px) 46vw, 19vw", "Sudadera blanca", "Sudadera blanca", "$790", "$590"],
  ["rb--bomber", "Abrigos", "1591047139829-d91aecb6caea", 1000, 640, "(max-width: 759px) 100vw, 40vw", "Bomber color ladrillo", "Bomber ladrillo", "$1,690", "$1,290"],
];

export default function Inicio() {
  const vuelo = useRef(null);
  useEffect(() => iniciar(vuelo.current), []);

  return (
    <main id="main">
      <svg className="defs" aria-hidden="true" focusable="false" width="0" height="0">
        <symbol id="s-boton" viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="currentColor" /><circle cx="50" cy="50" r="36" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="3" /><circle cx="40" cy="40" r="5.5" fill="#14232F" /><circle cx="60" cy="40" r="5.5" fill="#14232F" /><circle cx="40" cy="60" r="5.5" fill="#14232F" /><circle cx="60" cy="60" r="5.5" fill="#14232F" /><path d="M40 40L60 60M60 40L40 60" stroke="#14232F" strokeWidth="3" strokeLinecap="round" /></symbol>
        <symbol id="s-etiqueta" viewBox="0 0 120 200"><path d="M20 30H100V170L60 196L20 170Z" fill="currentColor" /><circle cx="60" cy="52" r="9" fill="#EEAEB4" /><path d="M60 52C60 20 90 14 100 0" fill="none" stroke="#14232F" strokeWidth="3" /><text x="60" y="118" textAnchor="middle" fontFamily="Anybody,sans-serif" fontWeight="900" fontSize="26" fill="#14232F">-25 %</text><path d="M34 136H86M34 148H86" stroke="#14232F" strokeWidth="3" strokeDasharray="10 7" /></symbol>
        <symbol id="s-cinta" viewBox="0 0 400 60"><rect width="400" height="60" rx="4" fill="currentColor" /><path d="M10 0V22M20 0V14M30 0V14M40 0V14M50 0V14M60 0V22M70 0V14M80 0V14M90 0V14M100 0V14M110 0V22M120 0V14M130 0V14M140 0V14M150 0V14M160 0V22M170 0V14M180 0V14M190 0V14M200 0V14M210 0V22M220 0V14M230 0V14M240 0V14M250 0V14M260 0V22M270 0V14M280 0V14M290 0V14M300 0V14M310 0V22M320 0V14M330 0V14M340 0V14M350 0V14M360 0V22M370 0V14M380 0V14M390 0V14" stroke="#14232F" strokeWidth="2" /><g fontFamily="Hanken Grotesk,sans-serif" fontWeight="700" fontSize="14" fill="#14232F"><text x="4" y="42">0</text><text x="52" y="42">10</text><text x="102" y="42">20</text><text x="152" y="42">30</text><text x="202" y="42">40</text><text x="252" y="42">50</text><text x="302" y="42">60</text><text x="352" y="42">70</text></g></symbol>
      </svg>

      <section className="vuelo" aria-label="Promociones" ref={vuelo}>
        <div className="escena">
          <div className="piso" aria-hidden="true"><div className="plano"></div></div>
          <div className="niebla" aria-hidden="true"></div>
          <div className="mundo">
            <div className="portada bg-blanco">
              <div className="p-txt">
                <h1>Ropa que aguanta el tirón</h1>
                <p>Rebajas de invierno: hasta 25&nbsp;% menos en abrigos, sudaderas y vestidos.</p>
                <Link className="btn" to="/productos?rebajas=1">Ver rebajas</Link>
              </div>
              <div className="p-foto"><Foto id="1483985988355-763728e1935b" w={1000} h={1300} sizes="(max-width: 759px) 100vw, 46vw" alt="Mujer con un abrigo color vino" prioridad /></div>
              <svg className="p-hilvan" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" fill="none" strokeLinecap="round">
                <defs><clipPath id="c-pag"><rect width="760" height="900" /></clipPath><clipPath id="c-foto"><rect x="760" width="680" height="900" /></clipPath></defs>
                <g clipPath="url(#c-pag)"><path id="hv" d="M-40 780C260 560 420 960 720 760S1060 360 1500 560" stroke="#14232F" strokeWidth="7" strokeDasharray="26 18" /></g>
                <g clipPath="url(#c-foto)"><path d="M-40 780C260 560 420 960 720 760S1060 360 1500 560" stroke="#fff" strokeWidth="7" strokeDasharray="26 18" /></g>
              </svg>
            </div>
            <div className="objetos" aria-hidden="true">
              {objetos.map(([c, x, y, z, w, r, vb, s]) => (
                <svg key={z} className={`obj ${c}`} style={{ "--x": x, "--y": y, "--z": z, "--w": w, "--r": r }} data-z={z} viewBox={vb}><use href={`#s-${s}`} /></svg>
              ))}
            </div>

            <article className="banner b-azul" style={{ "--n": 1, "--lado": -1 }} aria-labelledby="t-b1">
              <div className="perch" aria-hidden="true"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M5 100 L50 4 M95 100 L50 4" /></svg></div>
              <div className="cara bg-azul">
                <div className="b-foto"><Foto fetchPriority="low" id="1539533018447-63fcce2678e3" w={900} h={1200} sizes="(max-width: 759px) 86vw, 50vw" alt="Abrigo camel largo, abotonado, sobre fondo claro" /></div>
                <div className="b-txt">
                  <h2 id="t-b1">Abrigo camel</h2>
                  <p className="cifra"><span className="sr-only">Ahora </span>$2,490</p>
                  <p className="antes">Antes <s>$2,990</s></p>
                  <Link className="btn btn--claro" to="/productos?tipo=Abrigos">Ver abrigos</Link>
                </div>
              </div>
            </article>

            <article className="banner b-salvia" style={{ "--n": 2, "--lado": 1 }} aria-labelledby="t-b2">
              <i className="poste poste--i" aria-hidden="true"></i><i className="poste poste--d" aria-hidden="true"></i>
              <div className="cara bg-salvia">
                <div className="marco"><Foto fetchPriority="low" id="1591369822096-ffd140ec948f" w={700} h={940} sizes="(max-width: 759px) 42vw, 26vw" alt="Vestido de mezclilla azul" /></div>
                <div className="b-txt">
                  <h2 id="t-b2">24&nbsp;% menos en vestido de mezclilla</h2>
                  <p className="precios"><span className="antes">Antes <s>$1,290</s></span> <span className="ahora"><span className="sr-only">Ahora </span>$980</span></p>
                  <Link className="btn" to="/productos?tipo=Vestidos">Ver vestidos</Link>
                </div>
              </div>
            </article>

            <article className="banner b-coral" style={{ "--n": 3, "--lado": -1 }} aria-labelledby="t-b3">
              <div className="perch" aria-hidden="true"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M5 100 L50 4 M95 100 L50 4" /></svg></div>
              <div className="cara bg-coral">
                <div className="b-foto"><Foto fetchPriority="low" id="1620799140408-edc6dcb6d633" w={1400} h={760} sizes="(max-width: 759px) 86vw, 90vw" alt="Sudadera blanca de punto grueso" /></div>
                <div className="b-txt">
                  <h2 id="t-b3">Sudadera blanca, $590</h2>
                  <p className="antes">Antes <s>$790</s></p>
                  <Link className="btn" to="/productos?tipo=Tejidos">Ver tejidos</Link>
                </div>
              </div>
            </article>

            <article className="banner b-blanco" style={{ "--n": 4, "--lado": 1 }} aria-labelledby="t-b4">
              <i className="poste poste--i" aria-hidden="true"></i><i className="poste poste--d" aria-hidden="true"></i>
              <div className="cara bg-blanco">
                <i className="hilvan" aria-hidden="true"></i>
                <h2 id="t-b4"><span>Envío</span> <span>gratis</span> <span className="desde">desde $999</span></h2>
                <i className="hilvan" aria-hidden="true"></i>
                <Link className="btn" to="/productos">Ver productos</Link>
              </div>
            </article>

            <div className="final-pag bg-blanco">
              <div>
                <h2 id="t-rebajas">Lo rebajado esta semana</h2>
                <i className="hilvan" aria-hidden="true"></i>
              </div>
              <div className="fp-fotos" aria-hidden="true">
                {fotosFinal.map((id) => <Foto fetchPriority="low" key={id} id={id} w={500} h={700} sizes="25vw" />)}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="rebajas bg-blanco" aria-labelledby="t-rebajas">
        <div className="wrap rb-grid">
          {rebajas.map(([c, tipo, id, w, h, sizes, alt, nombre, antes, ahora]) => (
            <Link key={c} className={`rb ${c}`} to={`/productos?tipo=${tipo}`}>
              <Foto fetchPriority="low" id={id} w={w} h={h} sizes={sizes} alt={alt} />
              <span className="rb-info"><span className="rb-nombre">{nombre}</span><span className="rb-precio"><span className="sr-only">Antes </span><s>{antes}</s> <span className="sr-only">ahora</span> <strong>{ahora}</strong></span></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="probar bg-azul" aria-labelledby="t-probar">
        <div className="pr-foto"><Foto fetchPriority="low" id="1490481651871-ab68de25d43d" w={1000} h={900} sizes="(max-width: 759px) 100vw, 50vw" alt="Perchero con prendas claras" /></div>
        <div className="pr-txt">
          <h2 id="t-probar">Ven a probártelo</h2>
          <p>Estamos en la Roma Norte, de lunes a sábado.</p>
          <Link className="btn btn--claro" to="/contacto">Cómo llegar</Link>
        </div>
      </section>
    </main>
  );
}
