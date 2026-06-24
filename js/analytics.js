/* =====================================================
   ANALYTICS.JS — weekly calendar, study-hours chart,
   exam countdown, achievements. Also owns the function
   that records a completed Pomodoro session into the
   weekly log + today's stats (called from script.js).
===================================================== */

const WEEK_ORDER = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/* ---------------------------- Weekly Calendar ---------------------------- */
function renderCalendar() {
  const week = document.querySelector(".calendar .week");
  if (!week) return;

  const log = Store.getWeeklyLog();
  const today = todayAbbrev();

  week.innerHTML = "";
  WEEK_ORDER.forEach((day) => {
    const entry = log[day] || { subject: "—", hours: 0 };
    const card = document.createElement("article");
    card.className = "card" + (day === today ? " today" : "");
    card.innerHTML = `
      <h3>${day}</h3>
      <div class="study-info">
        <p>${entry.subject || "—"}</p>
        <span>${entry.hours} hr${entry.hours === 1 ? "" : "s"}</span>
      </div>
    `;
    week.appendChild(card);
  });
}

/* ---------------------------- Study Analytics chart ---------------------------- */
function renderAnalyticsChart() {
  const chart = document.getElementById("study-chart");
  if (!chart) return;

  const log = Store.getWeeklyLog();
  const hoursList = WEEK_ORDER.map((d) => (log[d] ? log[d].hours : 0));
  const max = Math.max(4, ...hoursList);

  chart.innerHTML = "";
  WEEK_ORDER.forEach((day) => {
    const hours = log[day] ? log[day].hours : 0;
    const heightPct = clampPercent((hours / max) * 100);

    const col = document.createElement("div");
    col.className = "bar-col";
    col.innerHTML = `
      <span class="bar-value">${hours}h</span>
      <div class="bar-track"><div class="bar-fill" style="height:${heightPct}%"></div></div>
      <span class="bar-day">${day}</span>
    `;
    chart.appendChild(col);
  });

  const totalHours = hoursList.reduce((a, b) => a + b, 0);
  const avg = totalHours / 7;
  const best = Math.max(...hoursList);

  setIfExists("analytics-total-hours", `${totalHours}h`);
  setIfExists("analytics-avg-hours", `${avg.toFixed(1)}h`);
  setIfExists("analytics-best-day", `${best}h`);
}

function setIfExists(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}

/* ---------------------------- Logging a finished Pomodoro session ---------------------------- */
function logPomodoroSession(subjectName, hours) {
  const log = Store.getWeeklyLog();
  const day = todayAbbrev();
  if (day === "Sun" || day === "Sat") {
    // weekend keys exist too — WEEK_ORDER already covers all 7
  }
  const entry = log[day] || { subject: subjectName, hours: 0 };
  entry.subject = subjectName;
  entry.hours = Math.round((entry.hours + hours) * 100) / 100;
  log[day] = entry;
  Store.setWeeklyLog(log);

  const stats = Store.getStats();
  stats.studiedToday = Math.round((stats.studiedToday + hours) * 100) / 100;
  stats.progress =
    stats.dailyGoal > 0
      ? clampPercent((stats.studiedToday / stats.dailyGoal) * 100)
      : 0;
  Store.setStats(stats);

  registerStudyToday();

  renderCalendar();
  renderAnalyticsChart();
  if (typeof displayStats === "function") displayStats();
  if (typeof showQuickStats === "function") showQuickStats();
  renderAchievements();
}

/* ---------------------------- Exam Countdown ---------------------------- */
function renderExamCountdown() {
  const card = document.getElementById("exam-countdown");
  if (!card) return;

  const exam = Store.getExam();
  const nameEl = card.querySelector(".exam-name");
  const dateEl = card.querySelector(".exam-date");
  const numberEl = card.querySelector(".countdown-number span");
  const labelEl = card.querySelector(".countdown-number small");

  if (nameEl) nameEl.textContent = exam.name || "Upcoming Exam";

  if (!exam.date) {
    if (dateEl) dateEl.textContent = "No date set — add one in Settings";
    if (numberEl) numberEl.textContent = "--";
    if (labelEl) labelEl.textContent = "";
    return;
  }

  const target = new Date(exam.date + "T00:00:00");
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const diffDays = Math.ceil((target - now) / (1000 * 60 * 60 * 24));

  if (dateEl) {
    dateEl.textContent = target.toLocaleDateString(undefined, {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }
  if (numberEl) numberEl.textContent = diffDays >= 0 ? diffDays : 0;
  if (labelEl)
    labelEl.textContent =
      diffDays > 1 ? "days left" : diffDays === 1 ? "day left" : "It's today!";
}

/* ---------------------------- Achievements ---------------------------- */
const ACHIEVEMENTS = [
  {
    id: "streak3",
    icon: "🔥",
    title: "3-Day Streak",
    desc: "Study 3 days in a row",
    check: (d) => d.streak >= 3,
  },
  {
    id: "streak7",
    icon: "🚀",
    title: "7-Day Streak",
    desc: "A full week, no skips",
    check: (d) => d.streak >= 7,
  },
  {
    id: "streak30",
    icon: "🏆",
    title: "30-Day Streak",
    desc: "A month of consistency",
    check: (d) => d.streak >= 30,
  },
  {
    id: "firstTask",
    icon: "✅",
    title: "Getting Started",
    desc: "Complete your first task",
    check: (d) => d.completedTasks >= 1,
  },
  {
    id: "taskMaster",
    icon: "📋",
    title: "Task Master",
    desc: "Complete 20 tasks",
    check: (d) => d.completedTasks >= 20,
  },
  {
    id: "explorer",
    icon: "📚",
    title: "Subject Explorer",
    desc: "Add 3 subjects",
    check: (d) => d.subjectCount >= 3,
  },
  {
    id: "allRounder",
    icon: "🌟",
    title: "All Rounder",
    desc: "Add 5 subjects",
    check: (d) => d.subjectCount >= 5,
  },
  {
    id: "goalCrusher",
    icon: "🎯",
    title: "Goal Crusher",
    desc: "Hit 100% of daily goal",
    check: (d) => d.progress >= 100,
  },
];

function renderAchievements() {
  const grid = document.getElementById("achievements-grid");
  if (!grid) return;

  const streak = Store.getStreak().streak || 0;
  const tasks = Store.getTasks();
  const subjects = Store.getSubjects();
  const stats = Store.getStats();

  const data = {
    streak,
    completedTasks: tasks.Completed.length,
    subjectCount: subjects.length,
    progress: stats.progress || 0,
  };

  grid.innerHTML = "";
  ACHIEVEMENTS.forEach((a) => {
    const unlocked = a.check(data);
    const div = document.createElement("div");
    div.className = "achievement" + (unlocked ? " unlocked" : "");
    div.innerHTML = `
      <div class="icon">${a.icon}</div>
      <h4>${a.title}</h4>
      <p>${a.desc}</p>
    `;
    grid.appendChild(div);
  });
}

window.addEventListener("load", () => {
  renderCalendar();
  renderAnalyticsChart();
  renderExamCountdown();
  renderAchievements();
});
