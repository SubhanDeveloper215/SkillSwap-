const asyncHandler = require("../utils/asyncHandler");
const User = require("../models/userModel");
const generateToken = require("../utils/generateToken");

// Shape the safe, public fields we send to the frontend (never the password).
const publicUser = (u) => ({
  _id: u._id,
  name: u.name,
  email: u.email,
  skills: u.skills,
  wantToLearn: u.wantToLearn,
  bio: u.bio,
  profileImage: u.profileImage,
  location: u.location,
  languages: u.languages,
  skillLevels: u.skillLevels,
  availability: u.availability,
  teachingExperience: u.teachingExperience,
  portfolioLinks: u.portfolioLinks,
  certificates: u.certificates,
  isVerified: u.isVerified,
  profileCompletion: getProfileCompletion(u),
});

const getProfileCompletion = (user) => {
  const fields = [user.name, user.bio, user.profileImage, user.skills?.length,
    user.wantToLearn?.length, user.languages?.length, user.availability?.length,
    user.teachingExperience, user.portfolioLinks?.length];
  return Math.round((fields.filter(Boolean).length / fields.length) * 100);
};

// @desc   Register a new user
// @route  POST /api/users/register
// @access Public
const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, skills, wantToLearn, bio, profileImage,
    location, languages, skillLevels, availability, teachingExperience,
    portfolioLinks, certificates } = req.body;

  if (!name || !email || !password) {
    res.status(400);
    throw new Error("Please provide name, email, and password");
  }
  // Reject non-string values so a body like {"email": {"$gt": ""}} cannot
  // inject a MongoDB query operator into the findOne below.
  if (typeof name !== "string" || typeof email !== "string" || typeof password !== "string") {
    res.status(400);
    throw new Error("name, email, and password must be text");
  }

  const exists = await User.findOne({ email });
  if (exists) {
    res.status(400);
    throw new Error("A user already exists with this email");
  }

  // Password gets hashed automatically by the model's pre-save hook.
  const user = await User.create({
    name,
    email,
    password,
    skills: skills || [],
    wantToLearn: wantToLearn || [],
    bio: bio || "",
    profileImage: profileImage || "",
    location: location || "",
    languages: languages || [],
    skillLevels: skillLevels || {},
    availability: availability || [],
    teachingExperience: teachingExperience || "",
    portfolioLinks: portfolioLinks || [],
    certificates: certificates || [],
  });

  res.status(201).json({ ...publicUser(user), token: generateToken(user._id) });
});

// @desc   Login and receive a token
// @route  POST /api/users/login
// @access Public
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Guard against NoSQL operator injection on this public endpoint
  // (e.g. {"email": {"$gt": ""}} would otherwise match the first user).
  if (typeof email !== "string" || typeof password !== "string") {
    res.status(401);
    throw new Error("Invalid email or password");
  }

  const user = await User.findOne({ email });
  if (user && (await user.matchPassword(password))) {
    res.json({ ...publicUser(user), token: generateToken(user._id) });
  } else {
    res.status(401);
    throw new Error("Invalid email or password");
  }
});

// @desc   Get my profile
// @route  GET /api/users/profile
// @access Private
const getProfile = asyncHandler(async (req, res) => {
  res.json(publicUser(req.user));
});

// @desc   Update my profile
// @route  PUT /api/users/profile
// @access Private
const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  // Only overwrite fields that were actually sent.
  if (req.body.name !== undefined) user.name = req.body.name;
  if (req.body.bio !== undefined) user.bio = req.body.bio;
  if (req.body.profileImage !== undefined) user.profileImage = req.body.profileImage;
  if (req.body.location !== undefined) user.location = req.body.location;
  if (Array.isArray(req.body.languages)) user.languages = req.body.languages;
  if (req.body.skillLevels !== undefined) user.skillLevels = req.body.skillLevels;
  if (Array.isArray(req.body.availability)) user.availability = req.body.availability;
  if (req.body.teachingExperience !== undefined) user.teachingExperience = req.body.teachingExperience;
  if (Array.isArray(req.body.portfolioLinks)) user.portfolioLinks = req.body.portfolioLinks;
  if (Array.isArray(req.body.certificates)) user.certificates = req.body.certificates;
  if (Array.isArray(req.body.skills)) user.skills = req.body.skills;
  if (Array.isArray(req.body.wantToLearn)) user.wantToLearn = req.body.wantToLearn;
  if (req.body.password) user.password = req.body.password; // re-hashed by pre-save hook

  const updated = await user.save();
  res.json(publicUser(updated));
});

// @desc   Get all users (except me). Optional skill/location/language filters.
// @route  GET /api/users
// @access Private
const getUsers = asyncHandler(async (req, res) => {
  const { skill, location, language } = req.query;

  const query = {
    _id: { $ne: req.user._id, $nin: req.user.blockedUsers || [] },
    isBlocked: { $ne: true },
  }; // everyone but me and blocked users
  if (skill !== undefined) {
    // Reject non-strings (e.g. ?skill[$ne]=x) and escape regex metacharacters
    // so a crafted value cannot inject an operator or trigger ReDoS.
    if (typeof skill !== "string") {
      res.status(400);
      throw new Error("skill filter must be text");
    }
    const safe = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    query.skills = { $regex: safe, $options: "i" };
  }
  if (location) query.location = { $regex: location, $options: "i" };
  if (language) query.languages = { $regex: language, $options: "i" };

  const users = await User.find(query).select("-password");
  res.json(users.map(publicUser));
});

module.exports = { registerUser, loginUser, getProfile, updateProfile, getUsers };
