const express = require('express');
const router = express.Router();
const {
  getAllMovies,
  getMovieById,
  createMovie,
  updateMovie,
  deleteMovie,
  searchMovies,
  getTopRatedMovies,
  getRecentMovies
} = require('../controllers/movie.controller');
const { authenticate } = require('../middlewares/authentication');
const { authorize } = require('../middlewares/authorization');

// Public routes
router.get('/', getAllMovies);
router.get('/search', searchMovies);
router.get('/top-rated', getTopRatedMovies);
router.get('/recent', getRecentMovies);
router.get('/:id', getMovieById);

// Protected routes (Admin only)
router.post('/', authenticate, authorize('admin'), createMovie);
router.patch('/:id', authenticate, authorize('admin'), updateMovie);
router.delete('/:id', authenticate, authorize('admin'), deleteMovie);

module.exports = router;
