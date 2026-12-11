import { useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router";

export default function Nav() {
  const [abierto, setAbierto] = useState(false);
  const btn = useRef(null);

  useEffect(() => {
    document.documentElement.classList.toggle("menu-abierto", abierto);
    return () => document.documentElement.classList.remove("menu-abierto");
  }, [abierto]);

  useEffect(() => {
    const ac = new AbortController();
    const { signal } = ac;
    const ancho = matchMedia("(min-width: 760px)");
    ancho.addEventListener("change", (e) => e.matches && setAbierto(false), { signal });
    document.addEventListener(
      "keydown",
      (e) => {
        if (e.key === "Escape" && btn.current?.getAttribute("aria-expanded") === "true") {
          setAbierto(false);
          btn.current.focus();
        }
      },
      { signal },
    );
    return () => ac.abort();
  }, []);

  const cerrar = (e) => e.target.closest("a") && setAbierto(false);
  const p = { prefetch: "viewport", end: true };

  return (
    <header className="nav">
      <Link className="logo" to="/" aria-label="hilván, inicio">
        <span>hilván</span>
        <i className="hilvan" aria-hidden="true"></i>
      </Link>
      <button
        ref={btn}
        className="nav-btn"
        type="button"
        aria-expanded={abierto}
        aria-controls="menu"
        onClick={() => setAbierto((a) => !a)}
      >
        Menú
      </button>
      <nav id="menu" aria-label="Principal" onClick={cerrar}>
        <NavLink to="/" {...p}>Inicio</NavLink>
        <NavLink to="/productos" {...p}>Productos</NavLink>
        <NavLink to="/nosotros" {...p}>Nosotros</NavLink>
        <NavLink to="/contacto" {...p}>Contáctanos</NavLink>
      </nav>
    </header>
  );
}
