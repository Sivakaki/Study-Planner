/* =====================================================
   SESSIONS.JS — "Today's Study Sessions" panel and the
   "Upcoming Tasks" panel (no separate tasks.js needed —
   both are short-lived daily planning lists).
===================================================== */

(function () {
  /* ---------------------------- Today's Sessions ---------------------------- */
  const sessionsPanel = document.querySelector(".sessions-panel");
  const sessionList = sessionsPanel ? sessionsPanel.querySelector("#session-items") : null;
  const addSessionBtn = sessionsPanel ? sessionsPanel.querySelector(".add-btn") : null;
  const sessionModal = document.getElementById("session-modal");
  const sessionForm = document.getElementById("session-form");

  function renderSessions() {
    if (!sessionList) return;
    const sessions = Store.getSessionsToday();
    sessionList.innerHTML = "";

    if (sessions.length === 0) {
      sessionList.innerHTML = `<div class="empty-state">No sessions planned for today.</div>`;
      return;
    }

    sessions.forEach((s) => {
      const row = document.createElement("div");
      row.className = "session" + (s.completed ? " completed" : "");
      row.innerHTML = `
        <div class="session-left">
          <input type="checkbox" ${s.completed ? "checked" : ""} />
          <label>${s.subject}</label>
        </div>
        <span>${s.time}</span>
        <button type="button" class="session-delete" title="Remove">✕</button>
      `;

      row.querySelector('input[type="checkbox"]').addEventListener("change", (e) => {
        toggleSession(s.id, e.target.checked);
      });
      row.querySelector(".session-delete").addEventListener("click", () => removeSession(s.id));

      sessionList.appendChild(row);
    });
  }

  function toggleSession(id, completed) {
    const sessions = Store.getSessionsToday();
    const item = sessions.find((s) => s.id === id);
    if (!item) return;
    item.completed = completed;
    Store.setSessionsToday(sessions);
    renderSessions();
  }

  function removeSession(id) {
    const sessions = Store.getSessionsToday().filter((s) => s.id !== id);
    Store.setSessionsToday(sessions);
    renderSessions();
  }

  if (addSessionBtn && sessionModal && sessionForm) {
    addSessionBtn.addEventListener("click", () => sessionModal.classList.remove("hidden"));
    sessionModal.querySelectorAll("[data-close-modal]").forEach((btn) =>
      btn.addEventListener("click", () => sessionModal.classList.add("hidden"))
    );
    sessionModal.addEventListener("click", (e) => {
      if (e.target === sessionModal) sessionModal.classList.add("hidden");
    });

    sessionForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const sessions = Store.getSessionsToday();
      sessions.push({
        id: Store.nextId(sessions),
        subject: sessionForm.subject.value.trim() || "Study Session",
        time: sessionForm.time.value.trim() || "Anytime",
        completed: false,
      });
      Store.setSessionsToday(sessions);
      renderSessions();
      sessionForm.reset();
      sessionModal.classList.add("hidden");
      showToast("Session added");
    });
  }

  /* ---------------------------- Upcoming Tasks ---------------------------- */
  const tasksDiv = document.querySelector(".upcoming-tasks .tasks");
  const addTaskBtn = document.querySelector(".upcoming-tasks .add-btn");
  const taskModal = document.getElementById("task-modal");
  const taskForm = document.getElementById("task-form");

  function renderTasks() {
    if (!tasksDiv) return;
    const tasks = Store.getTasks();
    tasksDiv.innerHTML = "";

    if (tasks.Pending.length === 0 && tasks.Completed.length === 0) {
      tasksDiv.innerHTML = `<div class="empty-state">No tasks yet — add one below.</div>`;
      return;
    }

    tasks.Pending.forEach((t) => tasksDiv.appendChild(taskRow(t, false)));
    tasks.Completed.forEach((t) => tasksDiv.appendChild(taskRow(t, true)));
  }

  function taskRow(task, completed) {
    const row = document.createElement("div");
    row.className = "task" + (completed ? " completed" : "");
    row.innerHTML = `
      <input type="checkbox" ${completed ? "checked" : ""} />
      <span>${task.text}</span>
      <button type="button" class="task-delete" title="Remove">✕</button>
    `;
    row.querySelector('input[type="checkbox"]').addEventListener("change", (e) => {
      toggleTask(task.id, e.target.checked);
    });
    row.querySelector(".task-delete").addEventListener("click", () => removeTask(task.id));
    return row;
  }

  function toggleTask(id, completed) {
    const tasks = Store.getTasks();
    const fromList = completed ? tasks.Pending : tasks.Completed;
    const toList = completed ? tasks.Completed : tasks.Pending;
    const idx = fromList.findIndex((t) => t.id === id);
    if (idx === -1) return;
    const [item] = fromList.splice(idx, 1);
    toList.push(item);
    Store.setTasks(tasks);
    renderTasks();
    if (typeof showQuickStats === "function") showQuickStats();
    if (typeof renderAchievements === "function") renderAchievements();
  }

  function removeTask(id) {
    const tasks = Store.getTasks();
    tasks.Pending = tasks.Pending.filter((t) => t.id !== id);
    tasks.Completed = tasks.Completed.filter((t) => t.id !== id);
    Store.setTasks(tasks);
    renderTasks();
    if (typeof showQuickStats === "function") showQuickStats();
  }

  if (addTaskBtn && taskModal && taskForm) {
    addTaskBtn.addEventListener("click", () => taskModal.classList.remove("hidden"));
    taskModal.querySelectorAll("[data-close-modal]").forEach((btn) =>
      btn.addEventListener("click", () => taskModal.classList.add("hidden"))
    );
    taskModal.addEventListener("click", (e) => {
      if (e.target === taskModal) taskModal.classList.add("hidden");
    });

    taskForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const tasks = Store.getTasks();
      const allIds = [...tasks.Pending, ...tasks.Completed];
      tasks.Pending.push({
        id: Store.nextId(allIds),
        text: taskForm.text.value.trim() || "New Task",
      });
      Store.setTasks(tasks);
      renderTasks();
      taskForm.reset();
      taskModal.classList.add("hidden");
      showToast("Task added");
      if (typeof showQuickStats === "function") showQuickStats();
    });
  }

  window.renderSessions = renderSessions;
  window.renderTasks = renderTasks;
  renderSessions();
  renderTasks();
})();
