const express = require('express');
const DailyLog = require('../models/DailyLog');
const Task = require('../models/Task');
const Profile = require('../models/Profile');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

// GET /api/analytics/heatmap?days=91
router.get('/heatmap', authMiddleware, async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 91;
    const since = new Date();
    since.setDate(since.getDate() - days);
    const sinceStr = since.toISOString().split('T')[0];

    const logs = await DailyLog.find({ date: { $gte: sinceStr } }).sort({ date: 1 });
    const heatmap = logs.map(l => ({
      date: l.date,
      value: l.pointsEarned > 0 ? Math.min(4, Math.ceil(l.pointsEarned / 30)) : 0,
      points: l.pointsEarned,
      tasks: l.totalTasksCompleted
    }));

    res.json(heatmap);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/analytics/points?days=14
router.get('/points', authMiddleware, async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 14;
    const since = new Date();
    since.setDate(since.getDate() - days);
    const sinceStr = since.toISOString().split('T')[0];

    const logs = await DailyLog.find({ date: { $gte: sinceStr } }).sort({ date: 1 });
    res.json(logs.map(l => ({
      date: l.date,
      points: l.pointsEarned,
      possible: l.pointsPossible,
      tasksCompleted: l.totalTasksCompleted,
      pct: l.pointsPossible > 0 ? Math.round(l.pointsEarned / l.pointsPossible * 100) : 0
    })));
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/analytics/summary
router.get('/summary', authMiddleware, async (req, res) => {
  try {
    const profile = await Profile.findById(req.user.id);
    const allLogs = await DailyLog.find();
    const avgPoints = allLogs.length > 0
      ? Math.round(allLogs.reduce((a,l) => a + l.pointsEarned, 0) / allLogs.length)
      : 0;
    const bestDay = allLogs.reduce((best, l) => l.pointsEarned > best ? l.pointsEarned : best, 0);

    res.json({
      totalPoints: profile.totalPoints,
      avgDailyPoints: avgPoints,
      bestDayPoints: bestDay,
      totalDaysLogged: allLogs.length,
      streak: profile.streak,
      longestStreak: profile.longestStreak,
      completedRounds: profile.completedRounds,
      tier: profile.tier
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
