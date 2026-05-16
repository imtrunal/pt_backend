const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Profile = require('../models/Profile');
const router = express.Router();

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    // Check against env or DB
    const adminUser = process.env.ADMIN_USERNAME || 'admin';
    const adminPass = process.env.ADMIN_PASSWORD || 'Aurora@2024';

    if (username !== adminUser || password !== adminPass) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Get or create profile
    let profile = await Profile.findOne({ username });
    if (!profile) {
      const hash = await bcrypt.hash(password, 12);
      profile = await Profile.create({ username, passwordHash: hash });
    }

    const token = jwt.sign(
      { id: profile._id, username },
      process.env.JWT_SECRET || 'aurora_secret',
      { expiresIn: '7d' }
    );

    res.json({ token, profile: {
      username: profile.username,
      streak: profile.streak,
      longestStreak: profile.longestStreak,
      totalPoints: profile.totalPoints,
      completedRounds: profile.completedRounds,
      tier: profile.tier,
      earnedBadges: profile.earnedBadges
    }});
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/auth/me
const authMiddleware = require('../middleware/auth');
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const profile = await Profile.findById(req.user.id).select('-passwordHash');
    if (!profile) return res.status(404).json({ message: 'Profile not found' });
    res.json(profile);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
