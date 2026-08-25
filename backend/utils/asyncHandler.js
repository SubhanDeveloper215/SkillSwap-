// Wraps async route handlers so we don't repeat try/catch everywhere.
// Any error thrown inside is forwarded to Express's error middleware via next().
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

module.exports = asyncHandler;
