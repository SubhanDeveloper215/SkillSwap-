const mongoose = require("mongoose");

// ==================================================
// Request model — one user asking to swap skills with another
// ==================================================
const requestSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected"],
      default: "pending",
    },
  },
  { timestamps: true }
);

// Backstop against a race condition: two near-simultaneous sends can both pass
// the findOne check in the controller. This partial unique index guarantees at
// most one PENDING request per sender->receiver pair at the database level,
// while still allowing a fresh request after a previous one was rejected.
requestSchema.index(
  { sender: 1, receiver: 1 },
  { unique: true, partialFilterExpression: { status: "pending" } }
);

module.exports = mongoose.model("Request", requestSchema);
