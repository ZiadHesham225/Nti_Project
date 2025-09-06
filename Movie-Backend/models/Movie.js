const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  image: {
    type: String,
    required: false,
    trim: true
  },
  description: {
    type: String,
    required: true,
    trim: true,
    maxlength: 2000
  },
  publish_date: {
    type: Date,
    required: true
  },
  genre: {
    type: String,
    required: true,
    trim: true,
    enum: ['Action', 'Comedy', 'Drama', 'Horror', 'Romance', 'Sci-Fi', 'Thriller', 'Documentary', 'Animation', 'Fantasy', 'Crime', 'Adventure', 'Mystery', 'Biography', 'History', 'War', 'Western', 'Musical', 'Family', 'Sport']
  },
  avg_rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 10
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for movie's reviews
movieSchema.virtual('reviews', {
  ref: 'Review',
  localField: '_id',
  foreignField: 'movie_id'
});

// Virtual for calculating average rating
movieSchema.virtual('reviewCount', {
  ref: 'Review',
  localField: '_id',
  foreignField: 'movie_id',
  count: true
});

// Method to calculate and update average rating
movieSchema.methods.calculateAverageRating = async function() {
  const Review = mongoose.model('Review');
  
  const stats = await Review.aggregate([
    {
      $match: { movie_id: this._id }
    },
    {
      $group: {
        _id: '$movie_id',
        avgRating: { $avg: '$rating' },
        numReviews: { $sum: 1 }
      }
    }
  ]);

  if (stats.length > 0) {
    this.avg_rating = Math.round(stats[0].avgRating * 10) / 10; // Round to 1 decimal place
  } else {
    this.avg_rating = 0;
  }
  
  await this.save();
};

// Index for better query performance
movieSchema.index({ name: 1 });
movieSchema.index({ genre: 1 });
movieSchema.index({ avg_rating: -1 });
movieSchema.index({ publish_date: -1 });

const Movie = mongoose.model('Movie', movieSchema);

module.exports = Movie;
