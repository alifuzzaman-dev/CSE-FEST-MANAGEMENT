
require("dotenv").config();

const { Pool } = require("pg");

const databaseUrl = process.env.DATABASE_URL;

console.log("DATABASE_URL loaded:", Boolean(databaseUrl));
console.log("NODE_ENV:", process.env.NODE_ENV);
console.log(
  "Database host:",
  databaseUrl ? new URL(databaseUrl).hostname : "MISSING"
);

if (!databaseUrl) {
  throw new Error("DATABASE_URL is missing!");
}

const pool = new Pool({
  connectionString: databaseUrl,
  ssl: {
    rejectUnauthorized: false,
  },
  connectionTimeoutMillis: 10000,
});

pool.on("connect", () => {
  console.log("PostgreSQL connected successfully!");
});

pool.on("error", (err) => {
  console.error("PostgreSQL pool error:", err);
});

module.exports = pool;
