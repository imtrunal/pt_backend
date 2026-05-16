const express = require('express');
const Profile = require('../models/Profile');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

// GET /api/streaks — get current streak info + badges
router.get('/', authMiddleware, async (req, res) => {
  try {
    const profile = await Profile.findById(req.user.id).select('-passwordHash');
    const BADGE_MILESTONES = [3,7,14,21,31,42,63,90];
    const allBadges = BADGE_MILESTONES.map(m => ({
      milestone: m,
      earned: profile.earnedBadges.some(b => b.milestone === m),
      earnedAt: profile.earnedBadges.find(b => b.milestone === m)?.earnedAt || null
    }));

    res.json({
      streak: profile.streak,
      longestStreak: profile.longestStreak,
      lastActiveDate: profile.lastActiveDate,
      gracePeriodUsed: profile.gracePeriodUsed,
      completedRounds: profile.completedRounds,
      currentRoundDay: profile.currentRoundDay,
      tier: profile.tier,
      badges: allBadges,
      earnedBadges: profile.earnedBadges
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
