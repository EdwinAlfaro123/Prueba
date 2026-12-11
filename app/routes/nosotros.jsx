import { useEffect, useRef } from "react";
import { Link } from "react-router";
import Foto from "../componentes/Foto";
import { iniciar } from "../efectos/enjambre";
import css from "../css/nosotros.css?url";

export const links = () => [{ rel: "stylesheet", href: css }];

export const meta = () => [
  { title: "Nosotros | Hilván" },
  { name: "description", content: "Quiénes somos en Hilván y por qué escogemos la ropa como la escogemos." },
];

const anios = [
  ["2018", "rosa", "1556905055-8f358a7a47b2", "Prendas dobladas con tulipanes sobre una mesa", "Una máquina prestada", "Empezamos en una sala de la Roma Norte, arreglando pantalones de vecinos con una máquina que no era nuestra."],
  ["2020", "salvia", "1523381210434-271e8be1f52b", "Perchas verdes con camisas colgadas", "Doce camisas", "Cosimos la primera colección: doce camisas de mezclilla. Se vendieron por mensaje, una a una."],
  ["2021", "blanco", "1490481651871-ab68de25d43d", "Perchero claro de la primera tienda", "La primera puerta", "Abrimos la tienda. Un perchero, un espejo y la mitad de la pared sin pintar."],
  ["2023", "azul", "1551488831-00ddcb6c6bd3", "Perchero con blazers y abrigos", "Aprendimos a abrigar", "Llegaron los abrigos y las chamarras. Nos tomó dos inviernos acertar con el largo de la manga."],
  ["2025", "coral", "1558769132-cb1aea458c5e", "Telas rosadas dobladas", "Medidas de verdad", "Empezamos a medir cada prenda en centímetros, porque una M no es igual en todas partes."],
  ["2026", "papel", "1489987707025-afc232f7ea0f", "Prendas colgadas en la tienda", "Seguimos en la misma calle", "Hoy hacemos doce prendas y las conocemos todas por su peso."],
];

export default function Nosotros() {
  const ref = useRef(null);
  useEffect(() => iniciar(ref.current), []);
  return (
    <main id="main" ref={ref}>
      <section className="intro bg-papel">
        <div className="wrap">
          <h1>Hecha a muchas manos</h1>
          <p className="intro-p">Ocho años contados por quienes los armaron. Baja y mira cómo lo hacen.</p>
        </div>
      </section>
      <nav className="anios" aria-label="Años de la historia">
        {anios.map(([a]) => <a key={a} href={`#a${a}`}>{a}</a>)}
      </nav>
      {anios.map(([a, bg, id, alt, t, p], i) => (
        <article key={a} className={`anio bg-${bg}`} id={`a${a}`} data-anio={a} data-bg={bg} data-l={i + 1} data-foto={id}>
          <div className="wrap anio-in">
            <figure><Foto id={id} w={900} h={700} sizes="(min-width: 760px) 50vw, 100vw" alt={alt} /></figure>
            <div className="anio-txt"><h2><span className="a">{a}</span> <span className="t">{t}</span></h2><p>{p}</p></div>
          </div>
        </article>
      ))}
      <section className="cierre bg-azul">
        <h2>Lo que sigue se está cosiendo</h2>
        <Link className="btn btn--claro" to="/productos">Ver productos</Link>
      </section>
    </main>
  );
}
