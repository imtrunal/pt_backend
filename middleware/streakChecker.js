const Profile = require('../models/Profile');
const DailyLog = require('../models/DailyLog');

const BADGE_MILESTONES = [3, 7, 14, 21, 31, 42, 63, 90];
const BADGE_NAMES = {3:'Sprouting',7:'On Fire',14:'Electrified',21:'Diamond',31:'Champion',42:'Rocket',63:'Stellar',90:'Legend'};

async function checkStreakGrace() {
  try {
    const profiles = await Profile.find();
    const today = new Date();
    today.setHours(0,0,0,0);

    for (const profile of profiles) {
      if (!profile.lastActiveDate) continue;

      const last = new Date(profile.lastActiveDate);
      last.setHours(0,0,0,0);
      const diffDays = Math.round((today - last) / (1000*60*60*24));

      if (diffDays === 1) {
        // Active yesterday — no action needed (will be updated on task completion)
        continue;
      } else if (diffDays === 2 && !profile.gracePeriodUsed) {
        // Grace period: missed 1 day, keep streak but mark grace used
        profile.gracePeriodUsed = true;
        await profile.save();
        console.log(`⚠️  Grace period applied for ${profile.username}`);
      } else if (diffDays > 2 || (diffDays === 2 && profile.gracePeriodUsed)) {
        // Streak broken
        console.log(`💔 Streak reset for ${profile.username} (${diffDays} days inactive)`);
        profile.streak = 0;
        profile.gracePeriodUsed = false;
        await profile.save();
      }
    }
  } catch (err) {
    console.error('Streak check error:', err);
  }
}

async function updateStreakOnCompletion(profile) {
  const today = new Date();
  today.setHours(0,0,0,0);
  const todayStr = today.toISOString().split('T')[0];

  if (!profile.lastActiveDate) {
    // First ever task
    profile.streak = 1;
    profile.lastActiveDate = today;
    profile.gracePeriodUsed = false;
  } else {
    const last = new Date(profile.lastActiveDate);
    last.setHours(0,0,0,0);
    const diffDays = Math.round((today - last) / (1000*60*60*24));

    if (diffDays === 0) {
      // Already active today — no change
    } else if (diffDays === 1) {
      profile.streak += 1;
      profile.lastActiveDate = today;
      profile.gracePeriodUsed = false;
    } else if (diffDays === 2 && !profile.gracePeriodUsed) {
      // Coming back after grace day
      profile.streak += 1;
      profile.lastActiveDate = today;
      profile.gracePeriodUsed = true;
    } else {
      // Streak broken, restart
      profile.streak = 1;
      profile.lastActiveDate = today;
      profile.gracePeriodUsed = false;
    }
  }

  // Update longest streak
  if (profile.streak > profile.longestStreak) {
    profile.longestStreak = profile.streak;
  }

  // Check for new badges
  const existingMilestones = profile.earnedBadges.map(b => b.milestone);
  for (const milestone of BADGE_MILESTONES) {
    if (profile.streak >= milestone && !existingMilestones.includes(milestone)) {
      profile.earnedBadges.push({ milestone, earnedAt: new Date(), name: BADGE_NAMES[milestone] });
      console.log(`🏅 Badge earned: ${BADGE_NAMES[milestone]} (${milestone} days)`);
    }
  }

  // Check round completion (every 90 days)
  if (profile.streak > 0 && profile.streak % 90 === 0) {
    profile.completedRounds += 1;
    profile.currentRoundDay = 0;
    profile.tier = profile.computeTier();
    console.log(`🎉 Round completed! Tier: ${profile.tier}`);
  } else {
    profile.currentRoundDay = profile.streak % 90;
  }

  return profile;
}

module.exports = { checkStreakGrace, updateStreakOnCompletion };
