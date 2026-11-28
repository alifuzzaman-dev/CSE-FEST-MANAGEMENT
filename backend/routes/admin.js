
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");
const adminAuth = require("../middleware/adminAuth");

const router = express.Router();

// ADMIN LOGIN
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required."
      });
    }

    const result = await pool.query(
      "SELECT * FROM admins WHERE email = $1 AND is_active = TRUE",
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        message: "Invalid email or password."
      });
    }

    const admin = result.rows[0];
    const isMatch = await bcrypt.compare(password, admin.password_hash);

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password."
      });
    }

    const token = jwt.sign(
      {
        id: admin.id,
        email: admin.email,
        role: "admin"
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      message: "Admin login successful!",
      token,
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email
      }
    });
  } catch (error) {
    console.error("Admin login error:", error.message);
    res.status(500).json({
      message: "Server error during admin login."
    });
  }
});

// GET LOGGED-IN ADMIN PROFILE
router.get("/me", adminAuth, (req, res) => {
  res.json({ admin: req.admin });
});

// DASHBOARD STATISTICS
router.get("/stats", adminAuth, async (req, res) => {
  try {
    const [students, events, registrations, pending] = await Promise.all([
      pool.query("SELECT COUNT(*) FROM students"),
      pool.query("SELECT COUNT(*) FROM events"),
      pool.query("SELECT COUNT(*) FROM registrations"),
      pool.query(
        "SELECT COUNT(*) FROM registrations WHERE status = 'Pending'"
      )
    ]);

    res.json({
      totalStudents: Number(students.rows[0].count),
      totalEvents: Number(events.rows[0].count),
      totalRegistrations: Number(registrations.rows[0].count),
      pendingRegistrations: Number(pending.rows[0].count)
    });
  } catch (error) {
    console.error("Admin stats error:", error.message);
    res.status(500).json({
      message: "Could not load dashboard statistics."
    });
  }
});

// GET ALL REGISTRATIONS
router.get("/registrations", adminAuth, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        r.id,
        r.student_id,
        s.student_id AS student_identifier,
        s.name AS student_name,
        s.email AS student_email,
        s.phone,
        s.department,
        e.name AS event_name,
        r.participation_type,
        r.status,
        r.registered_at
      FROM registrations r
      JOIN students s ON r.student_id = s.id
      JOIN events e ON r.event_id = e.id
      ORDER BY r.registered_at DESC
    `);

    res.json({ registrations: result.rows });
  } catch (error) {
    console.error("Admin registrations error:", error.message);
    res.status(500).json({ message: "Could not load registrations." });
  }
});

// APPROVE OR REJECT A REGISTRATION
router.patch("/registrations/:id/status", adminAuth, async (req, res) => {
  try {
    const { status } = req.body;
    const registrationId = Number(req.params.id);

    if (!Number.isInteger(registrationId) || registrationId <= 0) {
      return res.status(400).json({
        message: "Invalid registration ID."
      });
    }

    if (!["Approved", "Rejected"].includes(status)) {
      return res.status(400).json({
        message: "Status must be Approved or Rejected."
      });
    }

    const result = await pool.query(
      `UPDATE registrations
       SET status = $1
       WHERE id = $2
       RETURNING id, status`,
      [status, registrationId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Registration not found."
      });
    }

    res.json({
      message: `Registration ${status.toLowerCase()} successfully.`,
      registration: result.rows[0]
    });
  } catch (error) {
    console.error("Update registration error:", error.message);
    res.status(500).json({
      message: "Could not update registration."
    });
  }
});

module.exports = router;
