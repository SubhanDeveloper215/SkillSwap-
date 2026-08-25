// ==================================================
// MongoDB Connection (Day 1)
// ==================================================
// Keeps all database-connection logic in one place.
// server.js just calls connectDB() and forgets about it.
// ==================================================

const mongoose = require("mongoose");

const connectDB = async () => {
  // If you haven't added a connection string yet, warn clearly
  // instead of crashing. This lets you test the server on Day 1
  // before your MongoDB Atlas account is ready.
  if (!process.env.MONGO_URI) {
    console.warn("⚠️  MONGO_URI is not set in backend/.env — skipping DB connection for now.");
    console.warn("   Add your MongoDB Atlas connection string, then restart the server.");
    return;
  }

  try {
    // mongoose.connect returns a connection object we can inspect.
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB connection error: ${error.message}`);
    // On Day 1 we keep the server alive so you can still hit /api/health.
    // In strict production you may prefer to stop the process instead:
    //   process.exit(1);
  }
};

module.exports = connectDB;
