// Deja build/client servible como raíz de /Prueba/ y crea 404.html y .nojekyll.
import fs from "node:fs";
const c = "build/client";
const sub = `${c}/Prueba`;
// El fallback SPA queda en build/client/index.html: se guarda antes de que la ruta "/" lo sustituya.
if (fs.existsSync(sub)) {
  fs.copyFileSync(`${c}/index.html`, `${c}/404.html`);
  for (const f of fs.readdirSync(sub)) fs.cpSync(`${sub}/${f}`, `${c}/${f}`, { recursive: true, force: true });
  fs.rmSync(sub, { recursive: true });
}
fs.writeFileSync(`${c}/.nojekyll`, "");
