# Study Planner

A modern, full-featured web app for students to plan, track, and optimize their study schedules. Built with vanilla HTML, CSS, and JavaScript — no frameworks, no build tools, just clean code.

**Live Features:**
-  **Dark/Light Theme** — seamlessly toggle with persistent storage
-  **Dashboard** — real-time progress, quick stats, daily greeting
-  **Subject Management** — track progress, tasks, and study hours per subject
-  **Pomodoro Timer** — 25-min focused study sessions logged automatically
-  **Weekly Calendar** — see study hours and subjects at a glance
-  **Exam Countdown** — days remaining until your big day
-  **Achievements** — earn badges for streaks, task completion, and consistency
-  **Notifications** — get updates on progress and streaks
-  **Fully Responsive** — works perfectly on desktop, tablet, and mobile
---

##  Project Structure

```
Study-Planner/
├── index.html                      # Main dashboard page
├── css/
│   ├── theme.css                  # Light/Dark theme tokens (CSS variables)
│   ├── style.css                  # Shared components (buttons, forms, modals)
│   ├── dashboard.css              # Navbar, header, cards, sessions, tasks
│   ├── analytics.css              # Calendar, charts, countdown, achievements
│   └── responsive.css             # Mobile breakpoints
├── js/
│   ├── storage.js                 # localStorage API (single source of truth)
│   ├── profile.js                 # Profile menu & edit
│   ├── notification.js            # Notification bell & dropdown
│   ├── subjects.js                # Subject cards, add/edit/delete, details
│   ├── sessions.js                # Today's sessions & tasks checklist
│   ├── streak.js                  # Streak calculation & tracking
│   ├── analytics.js               # Charts, calendar, countdown, achievements
│   └── script.js                  # Theme toggle, clock, greeting, Pomodoro
├── pages/
│   ├── subjects.html              # Full subject management page
│   ├── analytics.html             # Detailed analytics & achievements
│   └── settings.html              # Profile, exam date, theme, reset
├── assets/
│   ├── logo.png
│   ├── profile.jpg
│   ├── bell.png
│   ├── notification.png
│   ├── dark-mode.png
│   ├── light-mode.png
│   ├── streak.jpg
│   └── favicon.png
└── README.md
```

---

##  Getting Started

### 1. **Open in Browser**
Simply open `index.html` in any modern browser (Chrome, Firefox, Safari, Edge).

No build process, no npm install — just click and go.

### 2. **First Time?**
Start by setting up your profile, adding your study subjects, and tracking your tasks.

**Edit your profile:**
- Click the profile icon (top-right)
- Click **Edit**
- Enter your name and daily study goal (hours)
- Click **Save**

### 3. **Navigate the App**

| Page | Purpose |
|------|---------|
| **Dashboard** (`index.html`) | Overview, quick stats, today's sessions, tasks, Pomodoro, preview of this week |
| **Subjects** (`pages/subjects.html`) | Add, edit, delete subjects; view detailed progress |
| **Analytics** (`pages/analytics.html`) | Study hours chart, weekly calendar, exam countdown, achievements |
| **Settings** (`pages/settings.html`) | Profile, exam date, theme, reset data |

---

##  How to Use

### Add a Subject
1. Click **Add Subject** (under "Subjects" panel or on the Subjects page)
2. Enter name, task counts, study hours, and upcoming sessions
3. Click **Save**

### Log a Study Session
**Using Pomodoro:**
1. Select the subject from the dropdown in the Pomodoro section
2. Click **Start** — the timer counts down 25 minutes
3. When done, it auto-logs ⅖ hours to the subject and today's stats

**Or manually:**
1. Go to Settings → Profile section
2. Adjust `Studied Today` (or edit a completed session via the dashboard)

### Track Today's Tasks
1. Click **Add Task** (under "Upcoming Tasks")
2. Check off completed tasks — they're moved to the "Completed" list automatically
3. Progress updates in real time

### Set Exam Countdown
1. Go to **Settings**
2. Enter exam name and date
3. The countdown appears on **Analytics** and the **Dashboard**

### Unlock Achievements
Study consistently to earn badges:
- 🔥 **3-Day Streak** — study 3 days in a row
- 🚀 **7-Day Streak** — a full week
- 🏆 **30-Day Streak** — a month of consistency
- ✅ **Getting Started** — complete your first task
- 📋 **Task Master** — complete 20 tasks
- 📚 **Subject Explorer** — add 3 subjects
- 🌟 **All Rounder** — add 5 subjects
- 🎯 **Goal Crusher** — hit 100% of daily goal

---

##  Theme System

The app uses **CSS custom properties (variables)** for theming.

- **Light theme** (default) → defined in `:root`
- **Dark theme** → applied when `body.dark` class is present

To toggle:
- Click the theme icon in the navbar (moon/sun)
- Choice is saved to `localStorage` and persists across sessions

All surfaces, text, shadows, and borders adapt automatically.

---

##  Data & Storage

**Everything is saved locally** to your browser's `localStorage`:
- Profile (name, daily goal)
- Subjects, tasks, sessions
- Study hours log (weekly)
- Streak counter
- Notifications
- Exam date
- Theme preference

**No server, no cloud sync** — data stays on this device.

**To reset:**
- Go to Settings → click **Reset All Data**
- Clears all progress to start fresh

---

##  Responsive Design

Breakpoints:
- **Desktop** (>1024px) — multi-column layouts, full sidebar
- **Tablet** (820–1024px) — 2-column grids, stacked sections
- **Mobile** (<820px) — hamburger nav, single column, optimized touch targets

All pages are mobile-first and tested on common devices.

---

##  Customization

### Change Colors
Edit `css/theme.css`:
```css
:root {
  --accent: #4caf50;           /* Primary green */
  --accent-2: #3b82f6;         /* Secondary blue */
  --danger: #ef4444;           /* Red for destructive actions */
  /* ... other colors ... */
}
```

### Adjust Pomodoro Length
In `js/script.js`, find:
```javascript
const SESSION_LENGTH = 25 * 60; // seconds
```
Change `25` to your preferred length (e.g., `45` for 45 minutes).

### Add More Achievements
In `js/analytics.js`, edit the `ACHIEVEMENTS` array:
```javascript
{ 
  id: "myBadge", 
  icon: "🎓", 
  title: "Custom Badge", 
  desc: "Unlock criteria", 
  check: (d) => d.streak >= 5 
}
```

---

##  Technical Highlights

### No Frameworks
- Vanilla HTML, CSS, JavaScript
- Zero dependencies
- ~100KB total (including assets)

### Code Organization
- **storage.js** — centralized data layer; every script reads/writes through `Store` object
- **Modular scripts** — each feature (`profile.js`, `subjects.js`, etc.) is self-contained
- **CSS variables** — theme system is entirely CSS-based; no JS hacks

### Progressive Enhancement
- Works offline after first load
- Graceful degradation on older browsers
- No reliance on external CDNs (fonts cached locally via Google Fonts)

---

##  Known Limitations

1. **Browser localStorage only** — data is device/browser-specific; can't sync across devices
2. **No undo** — deleting subjects/tasks is permanent (but there's a reset button)
3. **No image upload** — profile photo is fixed (CSS background can be customized)
4. **No notifications API** — notifications are in-app only (no browser alerts)

---

##  Tips for Best Results

1. **Start small** — add 2–3 subjects and build from there
2. **Use Pomodoro daily** — consistency builds streaks
3. **Set a realistic daily goal** — helps you see progress clearly
4. **Check Analytics weekly** — spot study patterns and adjust
5. **Back up your data** — export your `localStorage` before resetting (use DevTools → Application → Local Storage)

---

## 🌐 Browser Support

| Browser | Support |
|---------|---------|
| Chrome |  Full support |
| Firefox |  Full support |
| Safari |  Full support (iOS 12+) |
| Edge |  Full support |
| Internet Explorer |  Not supported |

---

##  License

Free to use, modify, and share. No attribution required.

---

## Future Ideas

- Cloud sync (Firebase, Supabase)
- Export study log as PDF
- Weekly email digest
- Study group invites
- AI-powered study recommendations
- Native mobile app

---

##  Questions?

- Check the **Settings** page for all options
- Inspect the **console** (F12) for helpful debug info
- Reset and start fresh anytime via Settings → Reset Data

**Happy studying! **
