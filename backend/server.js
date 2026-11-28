
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth");
const eventRoutes = require("./routes/events");
const registrationRoutes = require("./routes/registrations");
const adminRoutes = require("./routes/admin");

const app = express();

// MIDDLEWARE
app.use(cors({
  origin: [
    "http://localhost:5173",
    "http://localhost:5174"
  ],
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json());

// HOME ROUTE
app.get("/", (req, res) => {
  res.json({
    message: "CSE FEST 2026 Backend is running!",
  });
});

// HEALTH CHECK
app.get("/api/health", async (req, res) => {
  try {
    const pool = require("./config/db");
    await pool.query("SELECT 1");

    res.json({
      server: "Running",
      database: "Connected",
    });
  } catch (error) {
    res.status(500).json({
      server: "Running",
      database: "Disconnected",
      error: error.message,
    });
  }
});

// API ROUTES
app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/registrations", registrationRoutes);
app.use("/api/admin", adminRoutes);

// NOT FOUND
app.use((req, res) => {
  res.status(404).json({
    message: "API route not found.",
  });
});

// ERROR HANDLER
app.use((err, req, res, next) => {
  console.error(err.stack);

  res.status(500).json({
    message: "Internal server error.",
  });
});

// START SERVER
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`CSE FEST backend running on port ${PORT}`);
});
