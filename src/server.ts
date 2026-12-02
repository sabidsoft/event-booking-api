import app from "./app.js";
import env from "./config/env.js";
import pool from "./config/db.js";

try {
    await pool.query("SELECT 1");
    console.log("Database connected successfully");
}

catch (error) {
    console.error("Database connection failed:", error);
    process.exit(1);
}

app.listen(env.PORT, () => {
    console.log(`Server is running on port ${env.PORT}`);
});