import dotenv from "dotenv";
import { fileURLToPath } from "node:url";
import path from "node:path";
export const serverRoot = fileURLToPath(new URL("../../", import.meta.url));
dotenv.config({ path: path.join(serverRoot, ".env"), quiet: true });
if (process.argv.includes("--production")) process.env.NODE_ENV = "production";
export const basePath =
  "/" + (process.env.BASE_PATH || "").replace(/^\/+|\/+$/g, "");
export const mountPath = basePath === "/" ? "" : basePath;
export const siteUrl = (
  process.env.SITE_URL ||
  `http://localhost:${process.env.PORT || 3001}${mountPath}`
).replace(/\/$/, "");
