const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 10
  },
  comment: {
    type: String,
    trim: true,
    maxlength: 500
  },
  movie: {
    type: mongoose.Schema.ObjectId,
    ref: 'Movie',
    required: true
  },
  user: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for review's votes
reviewSchema.virtual('votes', {
  ref: 'Vote',
  localField: '_id',
  foreignField: 'review'
});

// Virtual for vote count
reviewSchema.virtual('voteCount', {
  ref: 'Vote',
  localField: '_id',
  foreignField: 'review',
  count: true
});

reviewSchema.index({ movie: 1, user: 1 }, { unique: true });

const Review = mongoose.model('Review', reviewSchema);

module.exports = Review;
