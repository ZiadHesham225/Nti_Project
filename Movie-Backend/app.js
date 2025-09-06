const express = require("express");
const mongoose = require("mongoose");
const swaggerUi = require('swagger-ui-express');
const swaggerDoc = require('./swagger.json');

const app = express();
app.use(express.json());

// Swagger Documentation
app.use('/swagger', swaggerUi.serve, swaggerUi.setup(swaggerDoc, {
  customSiteTitle: "Movie Backend API Documentation"
}));

// Routes
const userRoutes = require('./routes/user.route');
const movieRoutes = require('./routes/movie.route');
const reviewRoutes = require('./routes/review.route');
const voteRoutes = require('./routes/vote.route');

app.use('/users', userRoutes);
app.use('/movies', movieRoutes);
app.use('/reviews', reviewRoutes);
app.use('/votes', voteRoutes);



mongoose.connect("mongodb://127.0.0.1:27017/MoviesDB",)
  .then(() => {
    console.log("Connected to MongoDB");
    app.listen(3000, () => console.log("Server running on http://localhost:3000"));
  })
  .catch(err => console.error("MongoDB connection error:", err));