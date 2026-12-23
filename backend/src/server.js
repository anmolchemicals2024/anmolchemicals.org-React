import "./config/env.js";
import { createApp } from "./app.js";
import { pool } from "./config/database.js";
const app = await createApp();
const server = app.listen(Number(process.env.PORT || 3001), "0.0.0.0", () =>
  console.log(`Anmol Chemicals listening on port ${process.env.PORT || 3001}`),
);
async function shutdown() {
  server.close();
  await pool.end();
  process.exit(0);
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
