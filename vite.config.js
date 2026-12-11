import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";

export default defineConfig({
  base: "/Prueba/",
  plugins: [reactRouter()],
  server: { port: 5173, strictPort: true },
});
