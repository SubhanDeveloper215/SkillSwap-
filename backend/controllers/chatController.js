const asyncHandler = require("../utils/asyncHandler");
const Message = require("../models/chatModel");

// @desc   Send a chat message
// @route  POST /api/chat   body: { receiverId, message }
// @access Private
const sendMessage = asyncHandler(async (req, res) => {
  const { receiverId, message } = req.body;

  if (!receiverId || !message || !message.trim()) {
    res.status(400);
    throw new Error("receiverId and message are required");
  }

  const msg = await Message.create({
    sender: req.user._id,
    receiver: receiverId,
    message: message.trim(),
  });

  res.status(201).json(msg);
});

// @desc   Get the conversation between me and another user
// @route  GET /api/chat/:userId
// @access Private
const getMessages = asyncHandler(async (req, res) => {
  const me = req.user._id;
  const other = req.params.userId;

  // Messages either from me->other or other->me, oldest first.
  const messages = await Message.find({
    $or: [
      { sender: me, receiver: other },
      { sender: other, receiver: me },
    ],
  }).sort({ createdAt: 1 });

  res.json(messages);
});

module.exports = { sendMessage, getMessages };
