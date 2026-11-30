
const express = require("express");
const pool = require("../config/db");

const router = express.Router();

// GET ALL EVENTS
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
"SELECT * FROM events WHERE is_archived = FALSE ORDER BY id ASC"    );

    const events = result.rows.map((event) => ({
      ...event,
      type: event.participation_type,
    }));

    res.json(events);
  } catch (error) {
    console.error("Get events error:", error.message);
    res.status(500).json({
      message: "Could not load events.",
    });
  }
});

// GET ONE EVENT BY ID
router.get("/:id", async (req, res) => {
  try {
    const eventId = Number(req.params.id);

    if (!Number.isInteger(eventId) || eventId < 1) {
      return res.status(400).json({
        message: "Invalid event ID.",
      });
    }

    const result = await pool.query(
      "SELECT * FROM events WHERE id = $1",
      [eventId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Event not found.",
      });
    }

    const event = result.rows[0];

    res.json({
      ...event,
      type: event.participation_type,
    });
  } catch (error) {
    console.error("Get event error:", error.message);
    res.status(500).json({
      message: "Could not load event.",
    });
  }
});

module.exports = router;
