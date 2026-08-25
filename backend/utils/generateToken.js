const jwt = require("jsonwebtoken");

// Create a signed JWT that stores the user's id. Expires in 30 days.
// The frontend stores this token and sends it on every request.
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: "30d",
  });
};

module.exports = generateToken;
