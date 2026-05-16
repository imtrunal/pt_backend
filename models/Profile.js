const mongoose = require('mongoose');

const ProfileSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  streak: { type: Number, default: 0 },
  longestStreak: { type: Number, default: 0 },
  lastActiveDate: { type: Date, default: null },
  gracePeriodUsed: { type: Boolean, default: false },
  totalPoints: { type: Number, default: 0 },
  completedRounds: { type: Number, default: 0 }, // each round = 90 days
  currentRoundDay: { type: Number, default: 0 },
  tier: { type: String, enum: ['none','silver','gold','platinum'], default: 'none' },
  earnedBadges: [{ 
    milestone: Number, 
    earnedAt: Date,
    name: String
  }],
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

// Compute tier from completed rounds
ProfileSchema.methods.computeTier = function() {
  if (this.completedRounds >= 4) return 'platinum';
  if (this.completedRounds >= 2) return 'gold';
  if (this.completedRounds >= 1) return 'silver';
  return 'none';
};

module.exports = mongoose.model('Profile', ProfileSchema);
