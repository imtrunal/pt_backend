require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cron = require('node-cron');

const authRoutes = require('./routes/auth');
const taskRoutes = require('./routes/tasks');
const streakRoutes = require('./routes/streaks');
const analyticsRoutes = require('./routes/analytics');
const { checkStreakGrace } = require('./middleware/streakChecker');

const app = express();

// Middleware
app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/aurora_tracker')
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('❌ MongoDB error:', err));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/streaks', streakRoutes);
app.use('/api/analytics', analyticsRoutes);

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date() }));

// Cron: Run daily at midnight to check streaks (with 1-day grace)
cron.schedule('0 0 * * *', async () => {
  console.log('🕐 Running daily streak check...');
  await checkStreakGrace();
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Aurora backend running on port ${PORT}`));
