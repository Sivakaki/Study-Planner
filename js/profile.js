/* =====================================================
   PROFILE.JS — profile dropdown: view / edit / save
   Safe to include on every page; bails out quietly if
   the navbar's profile markup isn't present.
===================================================== */

(function () {
  const menu = document.querySelector(".profile-menu");
  const editBtn = document.querySelector(".edit-btn");
  const saveBtn = document.querySelector(".save-btn");
  const profileImg = document.querySelector(".profile > img");
  const menuUsername = document.getElementById("menu-username");

  if (!menu || !profileImg) return;

  function showProfile() {
    const info = Store.getProfile();
    const subjects = Store.getSubjects();
    const streak = Store.getStreak();

    const nameInput = document.getElementById("name");
    const goalInput = document.getElementById("goal");
    const subjectsEl = document.getElementById("subjects");
    const streakEl = document.getElementById("streak");

    if (nameInput) nameInput.value = info.name || "Student";
    if (goalInput) goalInput.value = info.goal || 6;
    if (subjectsEl) subjectsEl.textContent = `${subjects.length} subjects`;
    if (streakEl) streakEl.textContent = `${streak.streak || 0} days`;
    if (menuUsername) menuUsername.textContent = info.name || "Student";

    menu.classList.add("show");
  }

  function updateProfile() {
    const nameInput = document.getElementById("name");
    const goalInput = document.getElementById("goal");
    const name = nameInput ? nameInput.value.trim() : "";
    const goal = goalInput ? Number(goalInput.value) || 0 : 0;

    const info = Store.getProfile();
    info.name = name;
    info.goal = goal;
    Store.setProfile(info);

    const stats = Store.getStats();
    stats.dailyGoal = goal;
    Store.setStats(stats);

    if (nameInput) nameInput.setAttribute("readonly", true);
    if (goalInput) goalInput.setAttribute("readonly", true);

    if (menuUsername) menuUsername.textContent = name || "Student";

    if (editBtn) editBtn.classList.remove("hidden");
    if (saveBtn) saveBtn.classList.add("hidden");

    if (typeof updateDateTime === "function") updateDateTime();
    if (typeof displayStats === "function") displayStats();

    showToast("Profile saved");
  }

  if (editBtn) {
    editBtn.addEventListener("click", () => {
      const nameInput = document.getElementById("name");
      const goalInput = document.getElementById("goal");
      if (nameInput) nameInput.removeAttribute("readonly");
      if (goalInput) goalInput.removeAttribute("readonly");
      editBtn.classList.add("hidden");
      if (saveBtn) saveBtn.classList.remove("hidden");
    });
  }

  profileImg.addEventListener("click", (e) => {
    e.stopPropagation();
    if (menu.classList.contains("show")) {
      menu.classList.remove("show");
    } else {
      showProfile();
    }
  });

  if (saveBtn) saveBtn.addEventListener("click", updateProfile);

  document.addEventListener("click", (e) => {
    if (!menu.contains(e.target) && !profileImg.contains(e.target)) {
      menu.classList.remove("show");
    }
  });
})();
