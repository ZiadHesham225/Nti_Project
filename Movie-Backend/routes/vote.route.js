const express = require('express');
const router = express.Router();
const {
  getReviewVotes,
  voteOnReview,
  getUserVoteOnReview,
  deleteVote,
  getAllVotes
} = require('../controllers/vote.controller');
const { authenticate } = require('../middlewares/authentication');
const { authorize } = require('../middlewares/authorization');

// Public routes
router.get('/review/:reviewId', getReviewVotes);

// Protected routes (authenticated users)
router.post('/review/:reviewId', authenticate, voteOnReview);
router.get('/review/:reviewId/user', authenticate, getUserVoteOnReview);
router.delete('/:id', authenticate, deleteVote);

// Admin only routes
router.get('/', authenticate, authorize('admin'), getAllVotes);

module.exports = router;
