const asyncHandler = require("../utils/asyncHandler");
const Notification = require("../models/notificationModel");

const getNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .limit(50);
  res.json(notifications);
});

const markNotificationsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
  res.json({ message: "Notifications marked as read" });
});

module.exports = { getNotifications, markNotificationsRead };
