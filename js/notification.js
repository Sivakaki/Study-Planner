/* =====================================================
   NOTIFICATION.JS — bell dropdown + unread badge
===================================================== */

(function () {
  const bell = document.querySelector(".noti img");
  const notificationMenu = document.querySelector(".notification-menu");
  const notificationsDiv = document.querySelector(".notifications");
  const viewAllBtn = document.querySelector(".view-all-btn");
  const newNotiLabel = document.getElementById("new-noti");

  if (!bell || !notificationMenu) return;

  function iconFor(category) {
    if (category === "subject") return "📚";
    if (category === "streak") return "🔥";
    if (category === "completed") return "✅";
    return "🔔";
  }

  function renderItem(notification) {
    const item = document.createElement("div");
    item.classList.add("notification-item");

    const icon = document.createElement("div");
    icon.classList.add("notification-icon");
    icon.textContent = iconFor(notification.category);
    item.appendChild(icon);

    const div = document.createElement("div");
    const p = document.createElement("p");
    p.textContent = notification.message;
    const small = document.createElement("small");
    small.textContent = notification.time;
    div.appendChild(p);
    div.appendChild(small);

    item.appendChild(div);
    return item;
  }

  function renderUnreadOnly() {
    const notifications = Store.getNotifications();
    notificationsDiv.innerHTML = "";

    if (newNotiLabel) {
      newNotiLabel.textContent = notifications.new.length ? `${notifications.new.length} New` : "";
    }

    if (notifications.new.length === 0 && notifications.old.length === 0) {
      const div = document.createElement("div");
      div.className = "empty-state";
      div.textContent = "No notifications yet";
      notificationsDiv.appendChild(div);
      return;
    }

    if (notifications.new.length === 0) {
      const div = document.createElement("div");
      div.className = "empty-state";
      div.textContent = "No new notifications";
      notificationsDiv.appendChild(div);
    } else {
      notifications.new.forEach((n) => notificationsDiv.appendChild(renderItem(n)));
    }

    if (viewAllBtn) viewAllBtn.classList.remove("hidden");
  }

  function renderAll() {
    const notifications = Store.getNotifications();
    notificationsDiv.innerHTML = "";

    if (newNotiLabel) newNotiLabel.textContent = "";

    const all = [...notifications.new, ...notifications.old];
    if (all.length === 0) {
      const div = document.createElement("div");
      div.className = "empty-state";
      div.textContent = "No notifications yet";
      notificationsDiv.appendChild(div);
    } else {
      all.forEach((n) => notificationsDiv.appendChild(renderItem(n)));
    }

    notifications.old = all;
    notifications.new = [];
    Store.setNotifications(notifications);

    if (viewAllBtn) viewAllBtn.classList.add("hidden");
    notificationBubble();
  }

  function notificationBubble() {
    const notifications = Store.getNotifications();
    bell.src = notifications.new.length ? `${ASSET_BASE}notification.png` : `${ASSET_BASE}bell.png`;
  }

  bell.addEventListener("click", () => {
    const opening = !notificationMenu.classList.contains("show");
    notificationMenu.classList.toggle("show");
    if (opening) renderUnreadOnly();
  });

  if (viewAllBtn) viewAllBtn.addEventListener("click", renderAll);

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".noti")) {
      notificationMenu.classList.remove("show");
    }
  });

  // expose for script.js init
  window.notificationBubble = notificationBubble;
})();
