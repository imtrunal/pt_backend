const mongoose = require('mongoose');

const DailyLogSchema = new mongoose.Schema({
  date: { type: String, required: true, unique: true }, // YYYY-MM-DD
  totalTasksCreated: { type: Number, default: 0 },
  totalTasksCompleted: { type: Number, default: 0 },
  pointsEarned: { type: Number, default: 0 },
  pointsPossible: { type: Number, default: 0 },
  streakAtDay: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('DailyLog', DailyLogSchema);
