/* =====================================================
   STREAK.JS — daily streak tracking
   A day "counts" once the user has logged any study time
   today (see analytics.js -> logPomodoroSession).
===================================================== */

function updateStreak() {
  const today = new Date().toDateString();
  const obj = Store.getStreak();

  let streak = obj.streak || 0;
  const lastDate = obj.lastDate;

  if (!lastDate) {
    // first time visiting — streak starts at the existing value (don't force to 1
    // just for opening the app; it increments for real once study time is logged)
    Store.setStreak({ streak, lastDate: today });
    return streak;
  }

  const diffDays = Math.floor((new Date(today) - new Date(lastDate)) / (1000 * 60 * 60 * 24));

  if (diffDays > 1) {
    streak = 0; // missed a day — streak resets
    Store.setStreak({ streak, lastDate: obj.lastDate });
  }

  return streak;
}

function registerStudyToday() {
  const today = new Date().toDateString();
  const obj = Store.getStreak();

  if (obj.lastDate === today) {
    return obj.streak; // already counted today
  }

  const diffDays = obj.lastDate ? Math.floor((new Date(today) - new Date(obj.lastDate)) / (1000 * 60 * 60 * 24)) : null;

  let streak = obj.streak || 0;
  if (diffDays === 1) {
    streak += 1;
  } else {
    streak = 1; // first ever, or streak had a gap
  }

  Store.setStreak({ streak, lastDate: today });

  const profile = Store.getProfile();
  profile.streak = streak;
  Store.setProfile(profile);

  return streak;
}
