// ==================================================
// Error Handling Middleware (Day 1)
// ==================================================
// Two small middlewares that make every error response
// look the same, instead of leaking raw HTML stack traces.
// ==================================================

// Runs when NO route matched the request URL.
// It creates a 404 error and forwards it to errorHandler.
const notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error); // pass the error to the handler below
};

// The central error handler. Any time you call next(error) or
// throw inside an async route (with express-async support / try-catch),
// it ends up here and returns clean JSON.
const errorHandler = (err, req, res, next) => {
  // Choose the best status code, in priority order:
  //  1) an explicit code on the error (e.g. body-parser sends 400 for bad JSON)
  //  2) a code we already set on the response (our controllers do res.status(400) first)
  //  3) otherwise 500 (Internal Server Error)
  const statusCode =
    err.statusCode || err.status || (res.statusCode !== 200 ? res.statusCode : 500);

  res.status(statusCode).json({
    message: err.message,
    // Hide the stack trace in production; show it while developing.
    stack: process.env.NODE_ENV === "production" ? null : err.stack,
  });
};

module.exports = { notFound, errorHandler };
