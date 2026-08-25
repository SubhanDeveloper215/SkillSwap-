const asyncHandler = require("../utils/asyncHandler");
const User = require("../models/userModel");
const Report = require("../models/reportModel");

const blockUser = asyncHandler(async (req, res) => {
  if (String(req.params.userId) === String(req.user._id)) {
    res.status(400);
    throw new Error("You cannot block yourself");
  }
  await User.findByIdAndUpdate(req.user._id, {
    $addToSet: { blockedUsers: req.params.userId },
  });
  res.json({ message: "User blocked" });
});

const reportUser = asyncHandler(async (req, res) => {
  const { reason } = req.body;
  if (!reason || !reason.trim()) {
    res.status(400);
    throw new Error("A report reason is required");
  }
  const report = await Report.create({
    reporter: req.user._id,
    reportedUser: req.params.userId,
    reason: reason.trim(),
  });
  res.status(201).json(report);
});

module.exports = { blockUser, reportUser };
