const express = require("express");
const mongoose = require("mongoose");

const swagger = require('swagger-ui-express');
const swaggerDocs = require('./swagger.json');
const app = express();
app.use(express.json());


app.use(express.static('./Static'))

app.use('/api-docs' , swagger.serve , swagger.setup(swaggerDocs));

mongoose.connect("mongodb://127.0.0.1:27017/MoviesDB",)
  .then(() => {
    console.log("Connected to MongoDB");
    app.listen(3000, () => console.log("Server running on http://localhost:3000"));
  })
  .catch(err => console.error("MongoDB connection error:", err));