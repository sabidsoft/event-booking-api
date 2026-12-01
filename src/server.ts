import "dotenv/config";
import app from "./app.js";
import pool from "./config/db.js";

const PORT = process.env.PORT || 5000;

try {
    await pool.query("SELECT 1");
    console.log("Database connected successfully");
}

catch (error) {
    console.error("Database connection failed:", error);
    process.exit(1);
}

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});