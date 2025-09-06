const Review = require('../models/Review');
const Movie = require('../models/Movie');
const { getPagination, formatPaginatedResponse } = require('../utils/pagination');

// Get all reviews for a movie with pagination
exports.getMovieReviews = async (req, res) => {
  try {
    const { movieId } = req.params;
    const pagination = getPagination(req.query, 10);
    
    const filter = { movie: movieId };
    const totalDocs = await Review.countDocuments(filter);
    
    const reviews = await Review.find(filter)
      .populate('user', 'username')
      .populate('votes')
      .skip(pagination.skip)
      .limit(pagination.limit)
      .sort({ createdAt: -1 });

    const response = formatPaginatedResponse(reviews, totalDocs, pagination, 'Reviews retrieved successfully');
    res.status(200).json(response);
  } catch (error) {
    console.error('Error getting movie reviews:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get review by ID
exports.getReviewById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const review = await Review.findById(id)
      .populate('user', 'username')
      .populate('movie', 'name')
      .populate('votes');

    if (!review) {
      return res.status(404).json({ message: `Review with ID ${id} not found` });
    }

    res.status(200).json({
      message: 'Review retrieved successfully',
      data: review
    });
  } catch (error) {
    console.error('Error getting review:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Create new review
exports.createReview = async (req, res) => {
  try {
    const { rating, comment, movie } = req.body;
    const userId = req.user._id;

    // Check if user already reviewed this movie
    const existingReview = await Review.findOne({ movie, user: userId });
    if (existingReview) {
      return res.status(400).json({ message: 'You have already reviewed this movie' });
    }

    // Check if movie exists
    const movieExists = await Movie.findById(movie);
    if (!movieExists) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    const review = await Review.create({
      rating,
      comment,
      movie,
      user: userId
    });

    // Update movie's average rating
    await movieExists.calculateAverageRating();

    const populatedReview = await Review.findById(review._id)
      .populate('user', 'username')
      .populate('movie', 'name');

    res.status(201).json({
      message: 'Review created successfully',
      data: populatedReview
    });
  } catch (error) {
    console.error('Error creating review:', error);
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: 'Server error' });
  }
};

// Update review (only by review owner)
exports.updateReview = async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, comment } = req.body;
    const userId = req.user._id;

    const review = await Review.findById(id);
    
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    // Check if user owns the review
    if (review.user.toString() !== userId.toString()) {
      return res.status(403).json({ message: 'You can only update your own reviews' });
    }

    review.rating = rating || review.rating;
    review.comment = comment || review.comment;
    
    await review.save();

    // Update movie's average rating
    const movie = await Movie.findById(review.movie);
    await movie.calculateAverageRating();

    const updatedReview = await Review.findById(id)
      .populate('user', 'username')
      .populate('movie', 'name');

    res.status(200).json({
      message: 'Review updated successfully',
      data: updatedReview
    });
  } catch (error) {
    console.error('Error updating review:', error);
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete review (by review owner or admin)
exports.deleteReview = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    const userRole = req.user.role;

    const review = await Review.findById(id);
    
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    // Check if user owns the review or is admin
    if (review.user.toString() !== userId.toString() && userRole !== 'admin') {
      return res.status(403).json({ message: 'You can only delete your own reviews' });
    }

    const movieId = review.movie;
    await Review.findByIdAndDelete(id);

    // Update movie's average rating
    const movie = await Movie.findById(movieId);
    await movie.calculateAverageRating();

    res.status(200).json({
      message: 'Review deleted successfully',
      data: review
    });
  } catch (error) {
    console.error('Error deleting review:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get all reviews (for admin) with pagination
exports.getAllReviews = async (req, res) => {
  try {
    const pagination = getPagination(req.query, 10);
    const totalDocs = await Review.countDocuments();
    
    const reviews = await Review.find()
      .populate('user', 'username')
      .populate('movie', 'name')
      .skip(pagination.skip)
      .limit(pagination.limit)
      .sort({ createdAt: -1 });

    const response = formatPaginatedResponse(reviews, totalDocs, pagination, 'All reviews retrieved successfully');
    res.status(200).json(response);
  } catch (error) {
    console.error('Error getting all reviews:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
