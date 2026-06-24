console.log("Welcome to Study Planner...");

/* =====================================================
   SCRIPT.JS — app shell: theme toggle, clock + greeting,
   mobile nav, pomodoro timer, and the final on-load
   orchestration that ties every module's render together.
===================================================== */

const body = document.body;

/* ---------------------------- Theme toggle ---------------------------- */
const themeToggle = document.querySelector(".theme img");

const savedTheme = localStorage.getItem("theme") || "light";
if (savedTheme === "dark") body.classList.add("dark");
if (themeToggle) {
  themeToggle.src = savedTheme === "dark" ? `${ASSET_BASE}light-mode.png` : `${ASSET_BASE}dark-mode.png`;
}

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    body.classList.toggle("dark");
    const isDark = body.classList.contains("dark");
    themeToggle.src = isDark ? `${ASSET_BASE}light-mode.png` : `${ASSET_BASE}dark-mode.png`;
    localStorage.setItem("theme", isDark ? "dark" : "light");
  });
}

/* ---------------------------- Mobile nav toggle ---------------------------- */
const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelector(".nav-links");
if (navToggle && navLinks) {
  navToggle.addEventListener("click", () => navLinks.classList.toggle("show"));
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".nav-links") && !e.target.closest(".nav-toggle")) {
      navLinks.classList.remove("show");
    }
  });
}

/* ---------------------------- Date / time + greeting ---------------------------- */
const dateDiv = document.querySelector(".date");
const timeDiv = document.querySelector(".time");
const greeting = document.querySelector(".content h1");

function updateDateTime() {
  const now = new Date();

  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  if (dateDiv) {
    dateDiv.textContent = `${days[now.getDay()]}, ${String(now.getDate()).padStart(2, "0")} ${months[now.getMonth()]} ${now.getFullYear()}`;
  }
  if (timeDiv) {
    timeDiv.textContent = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  }

  if (greeting) {
    const info = Store.getProfile();
    const userName = info.name || "";

    if (userName === "") {
      greeting.textContent = "Welcome to Study Planner";
    } else if (now.getHours() < 12) {
      greeting.textContent = `Good Morning, ${userName}`;
    } else if (now.getHours() < 17) {
      greeting.textContent = `Good Afternoon, ${userName}`;
    } else {
      greeting.textContent = `Good Evening, ${userName}`;
    }
  }
}

updateDateTime();
setInterval(updateDateTime, 60000);

/* ---------------------------- Dashboard stats (progress circle / goal cards) ---------------------------- */
const progressPercent = document.getElementById("progress-percent");
const dailyGoalEl = document.getElementById("daily-goal");
const studiedTodayEl = document.getElementById("studied-today");

function displayStats() {
  const stats = Store.getStats();
  if (progressPercent) progressPercent.textContent = `${stats.progress}%`;
  if (dailyGoalEl) dailyGoalEl.textContent = `${stats.dailyGoal} Hours`;
  if (studiedTodayEl) studiedTodayEl.textContent = `${stats.studiedToday} Hours`;

  const circle = document.querySelector(".progress-circle");
  if (circle) circle.style.setProperty("--progress", stats.progress);
}

/* ---------------------------- Quick stat cards ---------------------------- */
const subjectsCountEl = document.querySelector(".quick-stat-cards .subjects");
const streakCountEl = document.querySelector(".quick-stat-cards .streak");
const tasksCountEl = document.getElementById("tasks");
const completedCountEl = document.getElementById("completed");

function showQuickStats() {
  const tasks = Store.getTasks();
  const subjects = Store.getSubjects();
  const streak = Store.getStreak();

  if (subjectsCountEl) subjectsCountEl.textContent = subjects.length;
  if (streakCountEl) streakCountEl.textContent = streak.streak || 0;
  if (tasksCountEl) tasksCountEl.textContent = tasks.Pending.length;
  if (completedCountEl) completedCountEl.textContent = tasks.Completed.length;
}

/* ---------------------------- Pomodoro timer ---------------------------- */
(function () {
  const minsEl = document.getElementById("mins");
  const secsEl = document.getElementById("secs");
  const startBtn = document.getElementById("start");
  const resetBtn = document.getElementById("reset");
  const sessionSelect = document.getElementById("curr-session-select");

  if (!minsEl || !secsEl || !startBtn || !resetBtn) return;

  const SESSION_LENGTH = 25 * 60; // seconds
  let remaining = SESSION_LENGTH;
  let timerId = null;
  let running = false;

  function populateSubjects() {
    if (!sessionSelect) return;
    const subjects = Store.getSubjects();
    sessionSelect.innerHTML = "";
    if (subjects.length === 0) {
      const opt = document.createElement("option");
      opt.textContent = "General Study";
      sessionSelect.appendChild(opt);
      return;
    }
    subjects.forEach((s) => {
      const opt = document.createElement("option");
      opt.value = s.name;
      opt.textContent = s.name;
      sessionSelect.appendChild(opt);
    });
  }

  function render() {
    const m = Math.floor(remaining / 60);
    const s = remaining % 60;
    minsEl.textContent = String(m).padStart(2, "0");
    secsEl.textContent = String(s).padStart(2, "0");
  }

  function tick() {
    remaining -= 1;
    render();
    if (remaining <= 0) {
      clearInterval(timerId);
      running = false;
      startBtn.textContent = "Start";
      const subjectName = sessionSelect ? sessionSelect.value : "General Study";
      logPomodoroSession(subjectName, 25 / 60);
      showToast(`Nice work! 25 min logged for ${subjectName}.`);
      remaining = SESSION_LENGTH;
      render();
    }
  }

  startBtn.addEventListener("click", () => {
    if (running) {
      clearInterval(timerId);
      running = false;
      startBtn.textContent = "Start";
    } else {
      running = true;
      startBtn.textContent = "Pause";
      timerId = setInterval(tick, 1000);
    }
  });

  resetBtn.addEventListener("click", () => {
    clearInterval(timerId);
    running = false;
    startBtn.textContent = "Start";
    remaining = SESSION_LENGTH;
    render();
  });

  populateSubjects();
  render();
  window.refreshPomodoroSubjects = populateSubjects;
})();

/* ---------------------------- Final on-load orchestration ---------------------------- */
window.addEventListener("load", () => {
  updateStreak();
  if (typeof notificationBubble === "function") notificationBubble();
  displayStats();
  showQuickStats();
});

console.log("App shell ready...");
