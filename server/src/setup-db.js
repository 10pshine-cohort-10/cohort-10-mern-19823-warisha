import "dotenv/config";
import { readFile } from "node:fs/promises";
import { createPool } from "./db.js";
/** @type {import("mysql2/promise").Pool} */
const pool = createPool();
try {
  /** @type {string} */
  const sql = await readFile(new URL("../schema.sql", import.meta.url), "utf8");
  for (const statement of sql.split(";").filter((s) => s.trim()))
    await pool.query(statement);
  console.log("Notes tables are ready.");
} catch (error) {
  console.error("Database setup failed:", error.code || error.name);
  throw error;
} finally {
  await pool.end();
}
