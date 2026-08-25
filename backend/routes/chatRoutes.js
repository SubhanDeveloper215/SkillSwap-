const express = require("express");
const router = express.Router();
const { sendMessage, getMessages } = require("../controllers/chatController");
const { protect } = require("../middleware/authMiddleware");

router.post("/", protect, sendMessage); // send a message
router.get("/:userId", protect, getMessages); // conversation with :userId

module.exports = router;
