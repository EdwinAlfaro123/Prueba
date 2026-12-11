import { Link } from "react-router";

export default function Pie() {
  return (
    <footer className="pie">
      <div className="wrap pie-in">
        <p className="pie-nombre">hilván</p>
        <nav aria-label="Pie">
          <Link to="/">Inicio</Link>
          <Link to="/productos">Productos</Link>
          <Link to="/nosotros">Nosotros</Link>
          <Link to="/contacto">Contáctanos</Link>
        </nav>
        <p>Lunes a sábado, de 11:00 a 20:00</p>
        <p className="pie-fotos">Fotos: Unsplash</p>
      </div>
    </footer>
  );
}
