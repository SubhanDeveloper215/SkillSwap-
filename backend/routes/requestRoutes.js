const express = require("express");
const router = express.Router();
const {
  sendRequest,
  getMyRequests,
  respondRequest,
} = require("../controllers/requestController");
const { protect } = require("../middleware/authMiddleware");

router.post("/", protect, sendRequest); // send a request
router.get("/", protect, getMyRequests); // my sent + received
router.put("/:id", protect, respondRequest); // accept / reject

module.exports = router;
