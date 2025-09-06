const mongoose = require('mongoose');

const voteSchema = new mongoose.Schema({
  vote: {
    type: Number,
    required: true,
    enum: [-1, 1]
  },
  review: {
    type: mongoose.Schema.ObjectId,
    ref: 'Review',
    required: [true, 'A vote must belong to a review.']
  },
  user: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: [true, 'A vote must belong to a user.']
  }
}, {
  timestamps: true
});

voteSchema.index({ review: 1, user: 1 }, { unique: true });

const Vote = mongoose.model('Vote', voteSchema);

module.exports = Vote;
