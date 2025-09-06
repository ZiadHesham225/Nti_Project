const express = require('express');
const router = express.Router();
const {
  getMovieReviews,
  getReviewById,
  createReview,
  updateReview,
  deleteReview,
  getAllReviews
} = require('../controllers/review.controller');
const { authenticate } = require('../middlewares/authentication');
const { authorize } = require('../middlewares/authorization');

// Public routes
router.get('/movie/:movieId', getMovieReviews);
router.get('/:id', getReviewById);

// Protected routes (authenticated users)
router.post('/', authenticate, createReview);
router.patch('/:id', authenticate, updateReview);
router.delete('/:id', authenticate, deleteReview);

// Admin only routes
router.get('/', authenticate, authorize('admin'), getAllReviews);

module.exports = router;
