const Vote = require('../models/Vote');
const Review = require('../models/Review');
const { getPagination, formatPaginatedResponse } = require('../utils/pagination');

// Get votes for a review
exports.getReviewVotes = async (req, res) => {
  try {
    const { reviewId } = req.params;
    
    const votes = await Vote.find({ review: reviewId })
      .populate('user', 'username');

    // Calculate vote summary
    const upvotes = votes.filter(vote => vote.vote === 1).length;
    const downvotes = votes.filter(vote => vote.vote === -1).length;
    const totalVotes = upvotes + downvotes;
    const score = upvotes - downvotes;

    res.status(200).json({
      message: 'Review votes retrieved successfully',
      data: {
        votes,
        summary: {
          upvotes,
          downvotes,
          totalVotes,
          score
        }
      }
    });
  } catch (error) {
    console.error('Error getting review votes:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Create or update vote
exports.voteOnReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { vote } = req.body; // 1 for upvote, -1 for downvote
    const userId = req.user._id;

    // Validate vote value
    if (vote !== 1 && vote !== -1) {
      return res.status(400).json({ message: 'Vote must be 1 (upvote) or -1 (downvote)' });
    }

    // Check if review exists
    const review = await Review.findById(reviewId);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    // Check if user is trying to vote on their own review
    if (review.user.toString() === userId.toString()) {
      return res.status(400).json({ message: 'You cannot vote on your own review' });
    }

    // Check if user already voted on this review
    let existingVote = await Vote.findOne({ review: reviewId, user: userId });

    if (existingVote) {
      // Update existing vote
      if (existingVote.vote === vote) {
        // Same vote - remove it (toggle off)
        await Vote.findByIdAndDelete(existingVote._id);
        return res.status(200).json({
          message: 'Vote removed successfully',
          data: null
        });
      } else {
        // Different vote - update it
        existingVote.vote = vote;
        await existingVote.save();
        
        const updatedVote = await Vote.findById(existingVote._id)
          .populate('user', 'username');
        
        return res.status(200).json({
          message: 'Vote updated successfully',
          data: updatedVote
        });
      }
    } else {
      // Create new vote
      const newVote = await Vote.create({
        vote,
        review: reviewId,
        user: userId
      });

      const populatedVote = await Vote.findById(newVote._id)
        .populate('user', 'username');

      res.status(201).json({
        message: 'Vote created successfully',
        data: populatedVote
      });
    }
  } catch (error) {
    console.error('Error voting on review:', error);
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: 'Server error' });
  }
};

// Get user's vote on a review
exports.getUserVoteOnReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const userId = req.user._id;

    const vote = await Vote.findOne({ review: reviewId, user: userId });

    res.status(200).json({
      message: 'User vote retrieved successfully',
      data: vote
    });
  } catch (error) {
    console.error('Error getting user vote:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete vote (by vote owner or admin)
exports.deleteVote = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    const userRole = req.user.role;

    const vote = await Vote.findById(id);
    
    if (!vote) {
      return res.status(404).json({ message: 'Vote not found' });
    }

    // Check if user owns the vote or is admin
    if (vote.user.toString() !== userId.toString() && userRole !== 'admin') {
      return res.status(403).json({ message: 'You can only delete your own votes' });
    }

    await Vote.findByIdAndDelete(id);

    res.status(200).json({
      message: 'Vote deleted successfully',
      data: vote
    });
  } catch (error) {
    console.error('Error deleting vote:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get all votes (for admin) with pagination
exports.getAllVotes = async (req, res) => {
  try {
    const pagination = getPagination(req.query, 10);
    const totalDocs = await Vote.countDocuments();
    
    const votes = await Vote.find()
      .populate('user', 'username')
      .populate({
        path: 'review',
        populate: {
          path: 'movie',
          select: 'name'
        }
      })
      .skip(pagination.skip)
      .limit(pagination.limit)
      .sort({ createdAt: -1 });

    const response = formatPaginatedResponse(votes, totalDocs, pagination, 'All votes retrieved successfully');
    res.status(200).json(response);
  } catch (error) {
    console.error('Error getting all votes:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
