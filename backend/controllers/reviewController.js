const asyncHandler = require("../utils/asyncHandler");
const Review = require("../models/reviewModel");

const createReview = asyncHandler(async (req, res) => {
  const { userId, rating, text } = req.body;
  if (!userId || !Number.isInteger(Number(rating)) || Number(rating) < 1 || Number(rating) > 5) {
    res.status(400);
    throw new Error("userId and a rating from 1 to 5 are required");
  }
  const review = await Review.findOneAndUpdate(
    { reviewer: req.user._id, reviewedUser: userId },
    { rating: Number(rating), text: text || "" },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
  res.status(201).json(review);
});

const getReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ reviewedUser: req.params.userId })
    .populate("reviewer", "name profileImage")
    .sort({ createdAt: -1 });
  const average = reviews.length
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
    : 0;
  res.json({ average: Number(average.toFixed(1)), reviews });
});

module.exports = { createReview, getReviews };
