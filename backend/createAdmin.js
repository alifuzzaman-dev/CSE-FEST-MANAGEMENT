
require("dotenv").config();

const bcrypt = require("bcryptjs");
const readline = require("readline");
const pool = require("./config/db");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function ask(question) {
  return new Promise((resolve) => {
    rl.question(question, resolve);
  });
}

async function createAdmin() {
  try {
    console.log("\n===== CREATE CSE FEST ADMIN =====\n");

    const name = await ask("Admin name: ");
    const email = await ask("Admin email: ");
    const password = await ask("Admin password: ");

    if (!name.trim() || !email.trim() || password.length < 8) {
      throw new Error(
        "Name and email are required. Password must be at least 8 characters."
      );
    }

    const existing = await pool.query(
      "SELECT id FROM admins WHERE email = $1",
      [email.trim()]
    );

    if (existing.rows.length > 0) {
      throw new Error("An admin with this email already exists.");
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const result = await pool.query(
      `INSERT INTO admins (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, name, email`,
      [name.trim(), email.trim(), passwordHash]
    );

    console.log("\nAdmin account created successfully!");
    console.log(result.rows[0]);

  } catch (error) {
    console.error("\nError:", error.message);
  } finally {
    rl.close();
    await pool.end();
  }
}

createAdmin();
