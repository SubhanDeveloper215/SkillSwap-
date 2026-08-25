// ==================================================
// SkillSwap API - Main Server Entry Point
// ==================================================
// Boots Express, connects to MongoDB, wires middleware,
// mounts all feature routes, and starts listening.
// ==================================================

const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");

const connectDB = require("./config/db");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

dotenv.config();
connectDB();

const app = express();

// -------------------- Global middleware --------------------
app.use(cors()); // allow the React frontend to call this API
app.use(express.json()); // parse JSON bodies -> req.body
app.use(express.urlencoded({ extended: true }));

// -------------------- Health / test routes --------------------
app.get("/", (req, res) => {
  res.json({ message: "🚀 SkillSwap API is running..." });
});
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", uptime: process.uptime() });
});

// -------------------- Feature routes --------------------
app.use("/api/users", require("./routes/userRoutes")); // auth + profile + list
app.use("/api/match", require("./routes/matchRoutes")); // AI skill matching
app.use("/api/requests", require("./routes/requestRoutes")); // swap requests
app.use("/api/chat", require("./routes/chatRoutes")); // messages
app.use("/api/ai", require("./routes/aiRoutes")); // AI chat suggestions
app.use("/api/notifications", require("./routes/notificationRoutes"));
app.use("/api/safety", require("./routes/safetyRoutes"));
app.use("/api/reviews", require("./routes/reviewRoutes"));

// -------------------- Error handling (must be LAST) --------------------
app.use(notFound); // unknown URL -> clean 404 JSON
app.use(errorHandler); // any error -> consistent JSON shape

// -------------------- Start --------------------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  const mode = process.env.NODE_ENV || "development";
  console.log(`✅ Server running in ${mode} mode on port ${PORT}`);
});
