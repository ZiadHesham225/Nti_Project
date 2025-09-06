const express = require("express");
const mongoose = require("mongoose");

const app = express();
app.use(express.json());

// User routes
const userRoutes = require('./routes/user.route');
app.use('/users', userRoutes);


mongoose.connect("mongodb://127.0.0.1:27017/MoviesDB",)
  .then(() => {
    console.log("Connected to MongoDB");
    app.listen(3000, () => console.log("Server running on http://localhost:3000"));
  })
  .catch(err => console.error("MongoDB connection error:", err));