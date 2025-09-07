const mongoose = require("mongoose");

// Define the schema
const CommentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true, // because every comment has a name
  },
  email: {
    type: String,
    required: true,
  },
  movie_id: {
    type: mongoose.Schema.Types.ObjectId, // since it's another document reference
    required: true,
    ref: "movies", // optional: only if you want to populate later
  },
  text: {
    type: String,
    required: true,
  },
  date: {
    type: Date,
    default: Date.now, // if not provided, set current date
  },
});

// Create a model
const Comment = mongoose.model("comments", CommentSchema);

module.exports = Comment;
