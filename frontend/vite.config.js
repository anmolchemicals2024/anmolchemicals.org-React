import { defineConfig, loadEnv } from "vite";
import { createRequire } from "node:module";
import path from "node:path";
const require = createRequire(import.meta.url);
const routerDomRoot = path.dirname(require.resolve("react-router-dom/package.json"));
const routerRoot = path.dirname(require.resolve("react-router/package.json"));
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const base = "/" + (env.VITE_BASE_PATH || "").replace(/^\/+|\/+$/g, "") + "/";
  const normalized = base === "//" ? "/" : base;
  return {
    base: normalized,
    ssr: { noExternal: ["react-router-dom", "react-router"] },
    resolve: { alias: [
      {find:/^react-router-dom$/,replacement:path.join(routerDomRoot,"dist/index.mjs")},
      {find:/^react-router$/,replacement:path.join(routerRoot,"dist/development/index.mjs")},
      {find:/^react-router\/dom$/,replacement:path.join(routerRoot,"dist/development/dom-export.mjs")},
    ] },
    server: {
      port: 5173,
      proxy: {
        [normalized + "api"]: {
          target: env.VITE_API_PROXY || "http://127.0.0.1:3001",
          changeOrigin: true,
        },
      },
    },
    build: { outDir: "dist", emptyOutDir: true },
  };
});
