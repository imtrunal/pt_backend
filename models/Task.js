const mongoose = require('mongoose');

const TaskSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  points: { type: Number, required: true, min: 1, max: 500 },
  date: { type: String, required: true }, // YYYY-MM-DD
  completed: { type: Boolean, default: false },
  completedAt: { type: Date, default: null },
  createdAt: { type: Date, default: Date.now }
});

// Index for efficient daily queries
TaskSchema.index({ date: 1 });

module.exports = mongoose.model('Task', TaskSchema);
