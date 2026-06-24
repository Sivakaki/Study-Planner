/* =====================================================
   SUBJECTS.JS — subject cards, add/edit/delete, details
   Works on index.html (preview grid) and pages/subjects.html
   (full management page) — both share #subject-cards.
===================================================== */

(function () {
  const subjectCards = document.getElementById("subject-cards");
  if (!subjectCards) return;

  const addBtn = document.querySelector(".subject-panel .add-btn, .subjects-page .add-btn");
  const modal = document.getElementById("subject-modal");
  const form = document.getElementById("subject-form");
  const detailsModal = document.querySelector(".view-details");

  function progressOf(subject) {
    if (!subject.totalTasks) return 0;
    return clampPercent((subject.completedTasks / subject.totalTasks) * 100);
  }

  function render() {
    subjectCards.innerHTML = "";
    const subjects = Store.getSubjects();

    if (subjects.length === 0) {
      subjectCards.innerHTML = `<div class="empty-state">No subjects yet — add your first one below.</div>`;
      return;
    }

    subjects.forEach((subject) => {
      const progress = progressOf(subject);
      const div = document.createElement("div");
      div.className = "subject-card";
      div.innerHTML = `
        <div class="subject-top">
          <h3>${subject.name}</h3>
          <p>Progress: ${progress}%</p>
        </div>
        <div class="progress-bar">
          <div class="progress" style="width: ${progress}%"></div>
        </div>
        <div class="subject-bottom">
          <div class="view-btn"><button type="button">View</button></div>
          <div class="subject-actions">
            <button type="button" class="edit-subject-btn" title="Edit">✎</button>
            <button type="button" class="delete-btn" title="Delete">🗑</button>
          </div>
        </div>
      `;

      div.querySelector(".view-btn button").addEventListener("click", () => showDetails(subject.id));
      div.querySelector(".edit-subject-btn").addEventListener("click", () => openModal(subject.id));
      div.querySelector(".delete-btn").addEventListener("click", () => deleteSubject(subject.id));

      subjectCards.appendChild(div);
    });
  }

  function showDetails(id) {
    if (!detailsModal) return;
    const subjects = Store.getSubjects();
    const subject = subjects.find((s) => s.id === id);
    if (!subject) return;

    const progress = progressOf(subject);

    detailsModal.classList.remove("hidden");
    setText("subject", subject.name);
    setText("total-tasks", subject.totalTasks);
    setText("completed-tasks", subject.completedTasks);
    setText("pending-tasks", subject.totalTasks - subject.completedTasks);
    setText("study-hours", `${subject.studyHours} hrs`);
    setText("progress", `${progress}%`);

    const bar = detailsModal.querySelector(".progress-bar .progress");
    if (bar) bar.style.width = `${progress}%`;

    const list = document.getElementById("session-list");
    if (list) {
      list.innerHTML = "";
      (subject.upcomingSessions || []).forEach((session) => {
        const li = document.createElement("li");
        li.textContent = session;
        list.appendChild(li);
      });
      if (!subject.upcomingSessions || subject.upcomingSessions.length === 0) {
        list.innerHTML = `<li class="empty-state" style="padding:6px 0;">No upcoming sessions logged</li>`;
      }
    }
  }

  function setText(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  }

  const closeDetailsBtn = document.getElementById("close-details");
  if (closeDetailsBtn && detailsModal) {
    closeDetailsBtn.addEventListener("click", () => detailsModal.classList.add("hidden"));
  }
  if (detailsModal) {
    detailsModal.addEventListener("click", (e) => {
      if (e.target === detailsModal) detailsModal.classList.add("hidden");
    });
  }

  /* ---------------------------- Add / Edit modal ---------------------------- */

  function openModal(editId) {
    if (!modal || !form) return;
    form.reset();
    form.dataset.editId = editId || "";
    modal.querySelector("h2").textContent = editId ? "Edit Subject" : "Add Subject";

    if (editId) {
      const subject = Store.getSubjects().find((s) => s.id === editId);
      if (subject) {
        form.name.value = subject.name;
        form.totalTasks.value = subject.totalTasks;
        form.completedTasks.value = subject.completedTasks;
        form.studyHours.value = subject.studyHours;
        form.sessions.value = (subject.upcomingSessions || []).join(", ");
      }
    }
    modal.classList.remove("hidden");
  }

  function closeModal() {
    if (modal) modal.classList.add("hidden");
  }

  if (addBtn) addBtn.addEventListener("click", () => openModal(null));

  if (modal) {
    modal.querySelectorAll("[data-close-modal]").forEach((btn) => btn.addEventListener("click", closeModal));
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
  }

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const subjects = Store.getSubjects();

      const data = {
        name: form.name.value.trim() || "Untitled Subject",
        totalTasks: Number(form.totalTasks.value) || 0,
        completedTasks: Math.min(Number(form.completedTasks.value) || 0, Number(form.totalTasks.value) || 0),
        studyHours: Number(form.studyHours.value) || 0,
        upcomingSessions: form.sessions.value
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      };

      const editId = form.dataset.editId ? Number(form.dataset.editId) : null;

      if (editId) {
        const idx = subjects.findIndex((s) => s.id === editId);
        if (idx > -1) subjects[idx] = { ...subjects[idx], ...data };
      } else {
        subjects.push({ id: Store.nextId(subjects), ...data });
      }

      Store.setSubjects(subjects);
      render();
      closeModal();
      showToast(editId ? "Subject updated" : "Subject added");
      if (typeof showQuickStats === "function") showQuickStats();
      if (typeof renderAchievements === "function") renderAchievements();
    });
  }

  function deleteSubject(id) {
    if (!confirm("Delete this subject? This can't be undone.")) return;
    const subjects = Store.getSubjects().filter((s) => s.id !== id);
    Store.setSubjects(subjects);
    render();
    showToast("Subject deleted");
    if (typeof showQuickStats === "function") showQuickStats();
  }

  window.renderSubjects = render;
  render();
})();
