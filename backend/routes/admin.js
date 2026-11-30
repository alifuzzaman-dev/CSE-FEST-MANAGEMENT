
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");
const adminAuth = require("../middleware/adminAuth");

const router = express.Router();

// ==========================================
// ADMIN LOGIN
// ==========================================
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
      [email.trim()]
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

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured.");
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

// ==========================================
// GET LOGGED-IN ADMIN PROFILE
// ==========================================
router.get("/me", adminAuth, (req, res) => {
  res.json({ admin: req.admin });
});

// ==========================================
// DASHBOARD STATISTICS
// ==========================================
router.get("/stats", adminAuth, async (req, res) => {
  try {
    const [students, events, registrations, pending] = await Promise.all([
      pool.query("SELECT COUNT(*) FROM students"),
      pool.query("SELECT COUNT(*) FROM events WHERE is_archived = FALSE"),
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

// ==========================================
// EVENT MANAGEMENT
// ==========================================

// GET ALL EVENTS (ADMIN)
router.get("/events", adminAuth, async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM events ORDER BY id DESC"
    );

    res.json({ events: result.rows });
  } catch (error) {
    console.error("Get admin events error:", error.message);
    res.status(500).json({
      message: "Could not load events."
    });
  }
});

// CREATE NEW EVENT
router.post("/events", adminAuth, async (req, res) => {
  try {
    const {
      name,
      description,
      icon,
      fee,
      participation_type,
      rules,
      schedule,
      prize
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Event name is required."
      });
    }

    const validTypes = [
      "Individual",
      "Team",
      "Individual and Team"
    ];

    if (!validTypes.includes(participation_type)) {
      return res.status(400).json({
        message: "Invalid participation type."
      });
    }

    const eventFee = Number(fee ?? 0);

    if (!Number.isFinite(eventFee) || eventFee < 0) {
      return res.status(400).json({
        message: "Event fee must be a valid non-negative number."
      });
    }

    if (rules !== undefined && !Array.isArray(rules)) {
      return res.status(400).json({
        message: "Event rules must be an array."
      });
    }

    const eventRules = (rules || [])
      .map(rule => String(rule).trim())
      .filter(Boolean);

    const result = await pool.query(
      `INSERT INTO events
       (name, description, icon, fee, participation_type, rules, schedule, prize)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [
        name.trim(),
        description || "",
        icon || "🎯",
        eventFee,
        participation_type,
        JSON.stringify(eventRules),
        schedule || "",
        prize || ""
      ]
    );

    res.status(201).json({
      message: "Event created successfully!",
      event: result.rows[0]
    });
  } catch (error) {
    console.error("Create event error:", error.message);
    res.status(500).json({
      message: "Could not create event."
    });
  }
});

// UPDATE EXISTING EVENT
router.put("/events/:id", adminAuth, async (req, res) => {
  try {
    const eventId = Number(req.params.id);

    if (!Number.isInteger(eventId) || eventId <= 0) {
      return res.status(400).json({
        message: "Invalid event ID."
      });
    }

    const {
      name,
      description,
      icon,
      fee,
      participation_type,
      rules,
      schedule,
      prize
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Event name is required."
      });
    }

    const validTypes = [
      "Individual",
      "Team",
      "Individual and Team"
    ];

    if (!validTypes.includes(participation_type)) {
      return res.status(400).json({
        message: "Invalid participation type."
      });
    }

    const eventFee = Number(fee ?? 0);

    if (!Number.isFinite(eventFee) || eventFee < 0) {
      return res.status(400).json({
        message: "Event fee must be a valid non-negative number."
      });
    }

    if (rules !== undefined && !Array.isArray(rules)) {
      return res.status(400).json({
        message: "Event rules must be an array."
      });
    }

    const eventRules = (rules || [])
      .map(rule => String(rule).trim())
      .filter(Boolean);

    const result = await pool.query(
      `UPDATE events
       SET name = $1,
           description = $2,
           icon = $3,
           fee = $4,
           participation_type = $5,
           rules = $6,
           schedule = $7,
           prize = $8
       WHERE id = $9
       RETURNING *`,
      [
        name.trim(),
        description || "",
        icon || "🎯",
        eventFee,
        participation_type,
        JSON.stringify(eventRules),
        schedule || "",
        prize || "",
        eventId
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Event not found."
      });
    }

    res.json({
      message: "Event updated successfully!",
      event: result.rows[0]
    });
  } catch (error) {
    console.error("Update event error:", error.message);
    res.status(500).json({
      message: "Could not update event."
    });
  }
});

// ==========================================
// ARCHIVE EVENT
// ==========================================
router.patch("/events/:id/archive", adminAuth, async (req, res) => {
  try {
    const eventId = Number(req.params.id);

    if (!Number.isInteger(eventId) || eventId <= 0) {
      return res.status(400).json({
        message: "Invalid event ID."
      });
    }

    const result = await pool.query(
      `UPDATE events
       SET is_archived = TRUE
       WHERE id = $1
       RETURNING *`,
      [eventId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Event not found."
      });
    }

    res.json({
      message: "Event archived successfully!",
      event: result.rows[0]
    });
  } catch (error) {
    console.error("Archive event error:", error.message);
    res.status(500).json({
      message: "Could not archive event."
    });
  }
});

// ==========================================
// RESTORE ARCHIVED EVENT
// ==========================================
router.patch("/events/:id/restore", adminAuth, async (req, res) => {
  try {
    const eventId = Number(req.params.id);

    if (!Number.isInteger(eventId) || eventId <= 0) {
      return res.status(400).json({
        message: "Invalid event ID."
      });
    }

    const result = await pool.query(
      `UPDATE events
       SET is_archived = FALSE
       WHERE id = $1
       RETURNING *`,
      [eventId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Event not found."
      });
    }

    res.json({
      message: "Event restored successfully!",
      event: result.rows[0]
    });
  } catch (error) {
    console.error("Restore event error:", error.message);
    res.status(500).json({
      message: "Could not restore event."
    });
  }
});

// ==========================================
// DELETE EVENT
// ==========================================
router.delete("/events/:id", adminAuth, async (req, res) => {
  try {
    const eventId = Number(req.params.id);

    if (!Number.isInteger(eventId) || eventId <= 0) {
      return res.status(400).json({
        message: "Invalid event ID."
      });
    }

    const result = await pool.query(
      "DELETE FROM events WHERE id = $1 RETURNING id",
      [eventId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Event not found."
      });
    }

    res.json({
      message: "Event deleted successfully!",
      id: result.rows[0].id
    });
  } catch (error) {
    if (error.code === "23503") {
      return res.status(409).json({
        message: "This event has registrations and cannot be deleted."
      });
    }

    console.error("Delete event error:", error.message);
    res.status(500).json({
      message: "Could not delete event."
    });
  }
});

// ==========================================
// GET ALL REGISTRATIONS
// ==========================================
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
    res.status(500).json({
      message: "Could not load registrations."
    });
  }
});

// ==========================================
// APPROVE OR REJECT A REGISTRATION
// ==========================================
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
