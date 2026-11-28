
const jwt = require("jsonwebtoken");
const pool = require("../config/db");

async function adminAuth(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Admin authentication required.",
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Only admin tokens are allowed
    if (decoded.role !== "admin") {
      return res.status(403).json({
        message: "Admin access denied.",
      });
    }

    // Check that the admin account is still active
    const result = await pool.query(
      "SELECT id, name, email FROM admins WHERE id = $1 AND is_active = TRUE",
      [decoded.id]
    );

    if (result.rows.length === 0) {
      return res.status(403).json({
        message: "Admin account is inactive or does not exist.",
      });
    }

    req.admin = result.rows[0];
    next();

  } catch (error) {
    console.error("Admin authentication error:", error.message);

    return res.status(401).json({
      message: "Invalid or expired admin token.",
    });
  }
}

module.exports = adminAuth;
