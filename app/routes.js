import { index, route } from "@react-router/dev/routes";

export default [
  index("routes/inicio.jsx"),
  route("productos", "routes/productos.jsx"),
  route("nosotros", "routes/nosotros.jsx"),
  route("contacto", "routes/contacto.jsx"),
];
