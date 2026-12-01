import { Pool } from "pg";

if (!process.env.DATABASE_URL)
    throw new Error("DATABASE_URL is not defined in environment variables.");

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

pool.on("error", (error) => {
    console.error("Unexpected database pool error:", error);
});

export default pool;