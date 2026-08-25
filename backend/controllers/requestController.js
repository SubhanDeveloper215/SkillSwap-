const asyncHandler = require("../utils/asyncHandler");
const Request = require("../models/requestModel");
const Notification = require("../models/notificationModel");

// @desc   Send a skill-swap request
// @route  POST /api/requests   body: { receiverId }
// @access Private
const sendRequest = asyncHandler(async (req, res) => {
  const senderId = req.user._id;
  const { receiverId } = req.body;

  if (!receiverId) {
    res.status(400);
    throw new Error("receiverId is required");
  }
  if (String(receiverId) === String(senderId)) {
    res.status(400);
    throw new Error("You cannot send a request to yourself");
  }

  // Prevent duplicates: once a request exists in either direction, block
  // another request between the same two users.
  const existing = await Request.findOne({
    $or: [
      { sender: senderId, receiver: receiverId },
      { sender: receiverId, receiver: senderId },
    ],
  });
  if (existing) {
    res.status(400);
    throw new Error("A request already exists between you two");
  }

  // The create can still collide with a concurrent request that slipped past the
  // findOne above; the partial unique index then throws E11000 (duplicate key),
  // which we map to the same clean 400 instead of a 500.
  try {
    const request = await Request.create({ sender: senderId, receiver: receiverId });
    await Notification.create({
      user: receiverId,
      message: `${req.user.name} sent you a skill-swap request`,
      type: "request",
    });
    res.status(201).json(request);
  } catch (err) {
    if (err && err.code === 11000) {
      res.status(400);
      throw new Error("A request already exists between you two");
    }
    throw err;
  }
});

// @desc   Get all requests involving me (sent + received)
// @route  GET /api/requests
// @access Private
const getMyRequests = asyncHandler(async (req, res) => {
  const me = req.user._id;
  const requests = await Request.find({
    $or: [{ sender: me }, { receiver: me }],
  })
    .populate("sender", "name email skills wantToLearn profileImage")
    .populate("receiver", "name email skills wantToLearn profileImage")
    .sort({ createdAt: -1 });

  res.json(requests);
});

// @desc   Accept or reject a request (only the receiver may do this)
// @route  PUT /api/requests/:id   body: { status: "accepted" | "rejected" }
// @access Private
const respondRequest = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!["accepted", "rejected"].includes(status)) {
    res.status(400);
    throw new Error("status must be 'accepted' or 'rejected'");
  }

  const request = await Request.findById(req.params.id);
  if (!request) {
    res.status(404);
    throw new Error("Request not found");
  }

  // Only the person who RECEIVED the request can respond to it.
  if (String(request.receiver) !== String(req.user._id)) {
    res.status(403);
    throw new Error("Only the receiver can respond to this request");
  }

  request.status = status;
  await request.save();
  res.json(request);
});

module.exports = { sendRequest, getMyRequests, respondRequest };
