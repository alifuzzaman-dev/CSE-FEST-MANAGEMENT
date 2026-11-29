const databaseUrl = process.env.DATABASE_URL;

console.log(
  "Database host:",
  databaseUrl ? new URL(databaseUrl).hostname : "MISSING"
);
const { Pool } = require("pg");
require("dotenv").config();
console.log("DATABASE_URL loaded:", Boolean(process.env.DATABASE_URL));
console.log("NODE_ENV:", process.env.NODE_ENV);

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl:
    process.env.NODE_ENV === "production"
      ? { rejectUnauthorized: false }
      : false,
});

pool.on("connect", () => {
  console.log("PostgreSQL connected successfully!");
});

pool.on("error", (err) => {
  console.error("Unexpected PostgreSQL error:", err.message);
});

module.exports = pool;
