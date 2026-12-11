import { Link, Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";
import Nav from "./componentes/Nav";
import Pie from "./componentes/Pie";
import base from "./css/base.css?url";
import anybody from "@fontsource-variable/anybody/files/anybody-latin-wdth-normal.woff2?url";
import hanken from "@fontsource-variable/hanken-grotesk/files/hanken-grotesk-latin-wght-normal.woff2?url";

const icono =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='%233F6078'/%3E%3Cpath d='M5 16h6M15 16h6M25 16h2' stroke='%23fff' stroke-width='3' stroke-linecap='round'/%3E%3C/svg%3E";

export const links = () => [
  { rel: "icon", href: icono },
  { rel: "preconnect", href: "https://images.unsplash.com" },
  ...[anybody, hanken].map((href) => ({
    rel: "preload", href, as: "font", type: "font/woff2", crossOrigin: "anonymous",
  })),
  { rel: "stylesheet", href: base },
];

export function Layout({ children }) {
  return (
    <html lang="es-MX" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#ffffff" />
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <Meta />
        <Links />
      </head>
      <body>
        <a className="saltar" href="#main">Saltar al contenido</a>
        <Nav />
        {children}
        <Pie />
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function Root() {
  return <Outlet />;
}

export function HydrateFallback() {
  return null;
}

export function ErrorBoundary() {
  return (
    <main id="main" className="wrap">
      <h1>No encontramos esta página</h1>
      <Link className="btn" to="/">Ir al inicio</Link>
    </main>
  );
}
