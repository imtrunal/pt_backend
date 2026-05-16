const express = require('express');
const Task = require('../models/Task');
const DailyLog = require('../models/DailyLog');
const Profile = require('../models/Profile');
const authMiddleware = require('../middleware/auth');
const { updateStreakOnCompletion } = require('../middleware/streakChecker');
const router = express.Router();

// GET /api/tasks?date=YYYY-MM-DD
router.get('/', authMiddleware, async (req, res) => {
  try {
    const date = req.query.date || new Date().toISOString().split('T')[0];
    const tasks = await Task.find({ date }).sort({ createdAt: 1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/tasks — create task for today
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { name, points, date } = req.body;
    if (!name || !points) return res.status(400).json({ message: 'Name and points required' });

    const taskDate = date || new Date().toISOString().split('T')[0];
    const task = await Task.create({ name, points: parseInt(points), date: taskDate });

    // Update daily log
    await DailyLog.findOneAndUpdate(
      { date: taskDate },
      { $inc: { totalTasksCreated: 1, pointsPossible: parseInt(points) } },
      { upsert: true, new: true }
    );

    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PATCH /api/tasks/:id/complete — mark task done
router.patch('/:id/complete', authMiddleware, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const wasCompleted = task.completed;
    task.completed = !task.completed;
    task.completedAt = task.completed ? new Date() : null;
    await task.save();

    // Update points and streak on profile
    const profile = await Profile.findById(req.user.id);
    if (task.completed && !wasCompleted) {
      profile.totalPoints += task.points;
      await updateStreakOnCompletion(profile);

      await DailyLog.findOneAndUpdate(
        { date: task.date },
        { $inc: { totalTasksCompleted: 1, pointsEarned: task.points }, $set: { streakAtDay: profile.streak } },
        { upsert: true }
      );
    } else if (!task.completed && wasCompleted) {
      profile.totalPoints = Math.max(0, profile.totalPoints - task.points);
    }
    await profile.save();

    res.json({ task, profile: { streak: profile.streak, totalPoints: profile.totalPoints, tier: profile.tier, earnedBadges: profile.earnedBadges } });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// DELETE /api/tasks/:id
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
