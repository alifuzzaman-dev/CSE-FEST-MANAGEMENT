
const express = require("express");
const pool = require("../config/db");
const authMiddleware = require("../middleware/auth");

const router = express.Router();

// REGISTER FOR AN EVENT
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { event_id, participation_type } = req.body;
    const studentId = req.user.id;

    if (
      !event_id ||
      !["Individual", "Team"].includes(participation_type)
    ) {
      return res.status(400).json({
        message: "Valid event and participation type are required.",
      });
    }

    // Archived events cannot be registered for
    const eventResult = await pool.query(
      "SELECT * FROM events WHERE id = $1 AND is_archived = FALSE",
      [event_id]
    );

    if (eventResult.rows.length === 0) {
      return res.status(404).json({
        message: "Event not found or is no longer available.",
      });
    }

    const event = eventResult.rows[0];

    if (
      event.participation_type !== "Individual and Team" &&
      event.participation_type !== participation_type
    ) {
      return res.status(400).json({
        message: "This participation type is not available for this event.",
      });
    }

    const result = await pool.query(
      `INSERT INTO registrations
       (student_id, event_id, participation_type)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [studentId, event_id, participation_type]
    );

    res.status(201).json({
      message: "Event registration successful!",
      registration: result.rows[0],
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        message: "You are already registered for this event.",
      });
    }

    console.error("Registration error:", error.message);
    res.status(500).json({
      message: "Could not register for event.",
    });
  }
});

// GET LOGGED-IN STUDENT'S REGISTRATIONS
router.get("/my", authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         r.id,
         r.participation_type,
         r.status,
         r.registered_at,
         e.id AS event_id,
         e.name AS event_name,
         e.fee,
         e.icon
       FROM registrations r
       JOIN events e ON r.event_id = e.id
       WHERE r.student_id = $1
       ORDER BY r.registered_at DESC`,
      [req.user.id]
    );

    res.json(result.rows);
  } catch (error) {
    console.error("Get registrations error:", error.message);
    res.status(500).json({
      message: "Could not load registrations.",
    });
  }
});

module.exports = router;
