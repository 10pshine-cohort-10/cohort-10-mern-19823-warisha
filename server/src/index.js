import "dotenv/config";
import { createPool, MysqlRepository } from "./db.js";
import { createApp } from "./app.js";
/** @type {import("mysql2/promise").Pool} */
const pool = createPool();
/** @type {import("express").Express} */
const app = createApp({ repository: new MysqlRepository(pool) });
const server = app.listen(Number(process.env.PORT || 3001), "127.0.0.1", () =>
  console.log("Notes API: http://127.0.0.1:3001"),
);
/** @returns {Promise<void>} */
async function stop() {
  server.close(async () => {
    try {
      await pool.end();
      process.exit(0);
    } catch (error) {
      console.error("Database shutdown failed:", error.code || error.name);
      process.exit(1);
    }
  });
}
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
