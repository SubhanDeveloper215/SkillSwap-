const jwt = require("jsonwebtoken");
const asyncHandler = require("../utils/asyncHandler");
const User = require("../models/userModel");

// ==================================================
// protect — guards private routes
// ==================================================
// It looks for a token in the "Authorization: Bearer <token>" header,
// verifies it, loads the matching user, and attaches it to req.user.
// If anything is wrong, it responds 401 (Unauthorized).
const protect = asyncHandler(async (req, res, next) => {
  let token;

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    token = authHeader.split(" ")[1];
  }

  if (!token) {
    res.status(401);
    throw new Error("Not authorized, no token");
  }

  // Verify the token signature/expiry.
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    res.status(401);
    throw new Error("Not authorized, token failed");
  }

  // Load the user (minus password) and attach to the request.
  req.user = await User.findById(decoded.id).select("-password");
  if (!req.user) {
    res.status(401);
    throw new Error("Not authorized, user not found");
  }

  next(); // all good — continue to the actual route
});

module.exports = { protect };
