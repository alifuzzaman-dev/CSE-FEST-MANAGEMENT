
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");
const authMiddleware = require("../middleware/auth");

const router = express.Router();

// STUDENT SIGNUP
router.post("/signup", async (req, res) => {
  try {
    const {
      name,
      student_id,
      email,
      department,
      phone,
      password,
    } = req.body;

    if (!name || !student_id || !email || !password) {
      return res.status(400).json({
        message: "Please fill in all required fields.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters.",
      });
    }

    const existing = await pool.query(
      "SELECT id FROM students WHERE email = $1 OR student_id = $2",
      [email, student_id]
    );

    if (existing.rows.length > 0) {
      return res.status(409).json({
        message: "Email or student ID already registered.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const result = await pool.query(
      `INSERT INTO students
       (name, student_id, email, department, phone, password_hash)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, name, student_id, email, department, phone`,
      [
        name,
        student_id,
        email,
        department || null,
        phone || null,
        passwordHash,
      ]
    );

    res.status(201).json({
      message: "Registration successful!",
      student: result.rows[0],
    });
  } catch (error) {
    console.error("Signup error:", error.message);
    res.status(500).json({
      message: "Server error during signup.",
    });
  }
});

// STUDENT LOGIN
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required.",
      });
    }

    const result = await pool.query(
      "SELECT * FROM students WHERE email = $1",
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    const student = result.rows[0];

    const isMatch = await bcrypt.compare(
      password,
      student.password_hash
    );

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    const token = jwt.sign(
      {
        id: student.id,
        email: student.email,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    const { password_hash, ...studentInfo } = student;

    res.json({
      message: "Login successful!",
      token,
      student: studentInfo,
    });
  } catch (error) {
    console.error("Login error:", error.message);
    res.status(500).json({
      message: "Server error during login.",
    });
  }
});

// GET LOGGED-IN STUDENT PROFILE
router.get("/me", authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, student_id, email, department, phone
       FROM students WHERE id = $1`,
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Student not found.",
      });
    }

    res.json({ student: result.rows[0] });
  } catch (error) {
    console.error("Profile error:", error.message);
    res.status(500).json({
      message: "Could not load profile.",
    });
  }
});

module.exports = router;
