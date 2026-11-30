
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth");
const eventRoutes = require("./routes/events");
const registrationRoutes = require("./routes/registrations");
const adminRoutes = require("./routes/admin");

const app = express();

// =====================================
// CORS CONFIGURATION
// =====================================

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "https://cse-fest-management.vercel.app",
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// =====================================
// MIDDLEWARE
// =====================================

app.use(express.json());

// =====================================
// HOME ROUTE
// =====================================

app.get("/", (req, res) => {
  res.json({
    message: "CSE FEST 2026 Backend is running!",
  });
});

// =====================================
// HEALTH CHECK
// =====================================

app.get("/api/health", async (req, res) => {
  try {
    const pool = require("./config/db");
    await pool.query("SELECT 1");

    res.json({
      server: "Running",
      database: "Connected",
    });
  } catch (error) {
    console.error("DATABASE ERROR:", error);

    res.status(500).json({
      server: "Running",
      database: "Disconnected",
      errorName: error.name,
      errorCode: error.code,
      errorDetail: String(error),
    });
  }
});

// =====================================
// API ROUTES
// =====================================

app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/registrations", registrationRoutes);
app.use("/api/admin", adminRoutes);

// =====================================
// NOT FOUND HANDLER
// =====================================

app.use((req, res) => {
  res.status(404).json({
    message: "API route not found.",
  });
});

// =====================================
// ERROR HANDLER
// =====================================

app.use((err, req, res, next) => {
  console.error(err.stack);

  res.status(500).json({
    message: "Internal server error.",
  });
});

// =====================================
// START SERVER
// =====================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`CSE FEST backend running on port ${PORT}`);
});
