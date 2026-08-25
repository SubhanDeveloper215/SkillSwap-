const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

// ==================================================
// User model
// ==================================================
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true, minlength: 6 },

    // Skills the user can TEACH others
    skills: { type: [String], default: [] },

    // Skills the user WANTS TO LEARN (used by the AI matcher)
    wantToLearn: { type: [String], default: [] },

    bio: { type: String, default: "" },
    profileImage: { type: String, default: "" },
    location: { type: String, default: "" },
    languages: { type: [String], default: [] },
    skillLevels: { type: Map, of: String, default: {} },
    availability: { type: [String], default: [] },
    teachingExperience: { type: String, default: "" },
    portfolioLinks: { type: [String], default: [] },
    certificates: { type: [String], default: [] },
    isVerified: { type: Boolean, default: false },
    isBlocked: { type: Boolean, default: false },
    isAdmin: { type: Boolean, default: false },
    blockedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true } // adds createdAt / updatedAt automatically
);

// --- Hash the password automatically before saving ---
// Runs on create() and on save() — but ONLY if the password changed,
// so editing a profile won't re-hash an already-hashed password.
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// --- Helper method to compare a login password with the stored hash ---
userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
