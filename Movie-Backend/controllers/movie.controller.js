const Movie = require('../models/Movie');
const { getPagination, formatPaginatedResponse } = require('../utils/pagination');

// Get all movies with filtering, sorting, and pagination
exports.getAllMovies = async (req, res) => {
  try {
    const { genre, minRating, maxRating, sortBy, order } = req.query;
    const pagination = getPagination(req.query, 10);
    
    // Build filter object
    const filter = {};
    if (genre) filter.genre = genre;
    if (minRating || maxRating) {
      filter.avg_rating = {};
      if (minRating) filter.avg_rating.$gte = Number(minRating);
      if (maxRating) filter.avg_rating.$lte = Number(maxRating);
    }

    // Build sort object
    const sort = {};
    if (sortBy) {
      sort[sortBy] = order === 'desc' ? -1 : 1;
    } else {
      sort.publish_date = -1; // Default sort by newest
    }

    // Get total count for pagination
    const totalDocs = await Movie.countDocuments(filter);

    const movies = await Movie.find(filter)
      .sort(sort)
      .skip(pagination.skip)
      .limit(pagination.limit)
      .populate('reviews')
      .populate({
        path: 'reviews',
        populate: {
          path: 'user',
          select: 'username'
        }
      });

    const response = formatPaginatedResponse(movies, totalDocs, pagination, 'Movies retrieved successfully');
    res.status(200).json(response);
  } catch (error) {
    console.error('Error getting movies:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get movie by ID
exports.getMovieById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const movie = await Movie.findById(id)
      .populate({
        path: 'reviews',
        populate: {
          path: 'user',
          select: 'username'
        }
      });

    if (!movie) {
      return res.status(404).json({ message: `Movie with ID ${id} not found` });
    }

    res.status(200).json({
      message: 'Movie retrieved successfully',
      data: movie
    });
  } catch (error) {
    console.error('Error getting movie:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Create new movie (Admin only)
exports.createMovie = async (req, res) => {
  try {
    const movieData = req.body;
    
    const movie = await Movie.create(movieData);
    
    res.status(201).json({
      message: 'Movie created successfully',
      data: movie
    });
  } catch (error) {
    console.error('Error creating movie:', error);
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: 'Server error' });
  }
};

// Update movie (Admin only)
exports.updateMovie = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    const movie = await Movie.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!movie) {
      return res.status(404).json({ message: `Movie with ID ${id} not found` });
    }

    res.status(200).json({
      message: 'Movie updated successfully',
      data: movie
    });
  } catch (error) {
    console.error('Error updating movie:', error);
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete movie (Admin only)
exports.deleteMovie = async (req, res) => {
  try {
    const { id } = req.params;
    
    const movie = await Movie.findByIdAndDelete(id);

    if (!movie) {
      return res.status(404).json({ message: `Movie with ID ${id} not found` });
    }

    res.status(200).json({
      message: 'Movie deleted successfully',
      data: movie
    });
  } catch (error) {
    console.error('Error deleting movie:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Search movies by name with pagination
exports.searchMovies = async (req, res) => {
  try {
    const { q } = req.query;
    const pagination = getPagination(req.query, 10);
    
    if (!q) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    const filter = { name: { $regex: q, $options: 'i' } };
    const totalDocs = await Movie.countDocuments(filter);

    const movies = await Movie.find(filter)
      .sort({ avg_rating: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit);

    const response = formatPaginatedResponse(movies, totalDocs, pagination, 'Search completed');
    res.status(200).json(response);
  } catch (error) {
    console.error('Error searching movies:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get top rated movies
exports.getTopRatedMovies = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    const movies = await Movie.find({ avg_rating: { $gt: 0 } })
      .sort({ avg_rating: -1 })
      .limit(Number(limit));

    res.status(200).json({
      message: 'Top rated movies retrieved successfully',
      data: movies
    });
  } catch (error) {
    console.error('Error getting top rated movies:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get recently added movies
exports.getRecentMovies = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    const movies = await Movie.find()
      .sort({ createdAt: -1 })
      .limit(Number(limit));

    res.status(200).json({
      message: 'Recent movies retrieved successfully',
      data: movies
    });
  } catch (error) {
    console.error('Error getting recent movies:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
