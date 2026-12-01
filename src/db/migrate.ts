import "dotenv/config";
import { readFile } from "node:fs/promises";
import path from "node:path";
import pool from "../config/db.js";

const schemaPath = path.join(import.meta.dirname, "schema.sql");

try {
    const sql = await readFile(schemaPath, "utf-8");
    await pool.query(sql);
    console.log("Database migration completed successfully");
}

catch (error) {
    console.error("Database migration failed:", error);
    process.exitCode = 1;
}

finally {
    await pool.end();
}