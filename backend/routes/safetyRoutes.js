const express = require("express");
const router = express.Router();
const { blockUser, reportUser } = require("../controllers/safetyController");
const { protect } = require("../middleware/authMiddleware");

router.post("/:userId/block", protect, blockUser);
router.post("/:userId/report", protect, reportUser);

module.exports = router;
