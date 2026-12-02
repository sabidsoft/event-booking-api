import { Pool } from "pg";
import env from "./env.js";

const pool = new Pool({
    connectionString: env.DATABASE_URL,
});

pool.on("error", (error) => {
    console.error("Unexpected database pool error:", error);
});

export default pool;