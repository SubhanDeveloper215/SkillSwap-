const express = require("express");
const router = express.Router();
const { suggestMessage } = require("../controllers/aiController");
const { protect } = require("../middleware/authMiddleware");

router.post("/suggest", protect, suggestMessage); // improve a chat message

module.exports = router;
