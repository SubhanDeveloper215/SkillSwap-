const express = require("express");
const router = express.Router();
const { getMatches } = require("../controllers/matchController");
const { protect } = require("../middleware/authMiddleware");

router.get("/", protect, getMatches); // GET /api/match

module.exports = router;
