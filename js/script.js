/* ============================================================
   To-Do Life Dashboard — script.js
   Single-file vanilla JS, no modules (supports file:// protocol)
   ============================================================ */

/* ============================================================
   Top-Level State
   ============================================================ */
const state = {
  /** @type {Array<{id: string, name: string, completed: boolean, createdAt: number}>} */
  tasks: [],

  /** @type {Array<{id: string, label: string, url: string}>} */
  links: [],

  /** @type {number} Pomodoro duration in minutes */
  pomodoroDuration: 25,

  /** @type {string} Current sort option: "default" | "alpha" | "completed-last" */
  currentSort: 'default',

  /** @type {number|null} setInterval handle for the countdown timer */
  timerInterval: null,

  /** @type {number} Remaining seconds on the countdown timer */
  remainingSeconds: 25 * 60,
};

/* ============================================================
   Utility — ID Generation
   ============================================================ */
/**
 * Generate a unique ID using crypto.randomUUID() with a fallback
 * for older browsers that don't support it.
 * @returns {string}
 */
function generateId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return Date.now().toString() + Math.random().toString(36).slice(2);
}

/* ============================================================
   Task 2 — Clock and Date Display
   ============================================================ */

/**
 * Format a Date object as "HH:MM:SS" with zero-padding.
 * @param {Date} date
 * @returns {string}
 */
function formatTime(date) {
  var h = String(date.getHours()).padStart(2, '0');
  var m = String(date.getMinutes()).padStart(2, '0');
  var s = String(date.getSeconds()).padStart(2, '0');
  return h + ':' + m + ':' + s;
}

/**
 * Format a Date object as "Weekday, DD Month YYYY"
 * e.g. "Saturday, 9 May 2026"
 * @param {Date} date
 * @returns {string}
 */
function formatDate(date) {
  var weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  var weekday = weekdays[date.getDay()];
  var day = date.getDate();
  var month = months[date.getMonth()];
  var year = date.getFullYear();
  return weekday + ', ' + day + ' ' + month + ' ' + year;
}

/**
 * Read the current time, update #clock and #date, and refresh the greeting.
 */
function updateClock() {
  var now = new Date();
  var clockEl = document.getElementById('clock');
  var dateEl = document.getElementById('date');
  if (clockEl) clockEl.textContent = formatTime(now);
  if (dateEl) dateEl.textContent = formatDate(now);
  // Keep greeting in sync with the current hour
  renderGreeting();
}

/**
 * Start the clock: fire immediately, then every 1000 ms.
 */
function startClock() {
  updateClock();
  setInterval(updateClock, 1000);
}

/* ============================================================
   Task 3 — Greeting Component
   ============================================================ */

/**
 * Map an hour (0–23) to a greeting phrase.
 * 5–11  → "Good morning"
 * 12–17 → "Good afternoon"
 * 18–20 → "Good evening"
 * 21–23 and 0–4 → "Good night"
 * @param {number} hour
 * @returns {string}
 */
function getGreetingPhrase(hour) {
  if (hour >= 5 && hour <= 11) return 'Good morning';
  if (hour >= 12 && hour <= 17) return 'Good afternoon';
  if (hour >= 18 && hour <= 20) return 'Good evening';
  return 'Good night';
}

/**
 * Read the saved name from localStorage.
 * Returns "" on any failure (unavailable storage, missing key, etc.).
 * @returns {string}
 */
function loadName() {
  try {
    return localStorage.getItem('dashboard_name') || '';
  } catch (e) {
    return '';
  }
}

/**
 * Trim and persist the user's name, then re-render the greeting.
 * @param {string} name
 */
function saveName(name) {
  var trimmed = name.trim();
  try {
    localStorage.setItem('dashboard_name', trimmed);
  } catch (e) {
    // Storage unavailable — continue without persistence
  }
  renderGreeting();
}

/**
 * Compose the greeting phrase + name and write it to #greeting.
 */
function renderGreeting() {
  var hour = new Date().getHours();
  var phrase = getGreetingPhrase(hour);
  var name = loadName();
  var greeting = name ? phrase + ', ' + name : phrase;
  var el = document.getElementById('greeting');
  if (el) el.textContent = greeting;
}

/* ============================================================
   Task 4 — Focus Timer
   ============================================================ */

/**
 * Read the saved Pomodoro duration from localStorage.
 * Defaults to 25 if missing or invalid.
 * @returns {number}
 */
function loadDuration() {
  try {
    var raw = localStorage.getItem('dashboard_duration');
    if (raw !== null) {
      var parsed = parseInt(raw, 10);
      if (!isNaN(parsed) && parsed >= 1 && parsed <= 120) return parsed;
    }
  } catch (e) {
    // Fall through to default
  }
  return 25;
}

/**
 * Validate and persist a new Pomodoro duration.
 * Accepts integers in [1, 120]; shows #timer-error on failure.
 * On success, resets the timer to the new duration.
 * @param {number|string} minutes
 */
function saveDuration(minutes) {
  var errorEl = document.getElementById('timer-error');
  var parsed = parseInt(minutes, 10);
  if (isNaN(parsed) || parsed < 1 || parsed > 120 || String(parsed) !== String(parseInt(minutes, 10))) {
    if (errorEl) errorEl.textContent = 'Duration must be a whole number between 1 and 120.';
    return;
  }
  if (errorEl) errorEl.textContent = '';
  try {
    localStorage.setItem('dashboard_duration', String(parsed));
  } catch (e) {
    // Storage unavailable — continue in-session
  }
  state.pomodoroDuration = parsed;
  resetTimer();
}

/**
 * Format a total number of seconds as "MM:SS".
 * @param {number} totalSeconds
 * @returns {string}
 */
function formatTimerDisplay(totalSeconds) {
  var mins = Math.floor(totalSeconds / 60);
  var secs = totalSeconds % 60;
  return String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0');
}

/**
 * Start the countdown timer. Prevents double-start.
 */
function startTimer() {
  if (state.timerInterval !== null) return; // Already running
  state.timerInterval = setInterval(timerTick, 1000);
}

/**
 * Decrement remaining seconds, update the display, and fire completion at 0.
 */
function timerTick() {
  if (state.remainingSeconds > 0) {
    state.remainingSeconds -= 1;
  }
  var displayEl = document.getElementById('timer-display');
  if (displayEl) displayEl.textContent = formatTimerDisplay(state.remainingSeconds);
  if (state.remainingSeconds === 0) {
    clearInterval(state.timerInterval);
    state.timerInterval = null;
    notifyTimerComplete();
  }
}

/**
 * Pause the countdown without changing remaining time.
 */
function stopTimer() {
  if (state.timerInterval !== null) {
    clearInterval(state.timerInterval);
    state.timerInterval = null;
  }
}

/**
 * Stop the countdown and restore the display to the full Pomodoro duration.
 */
function resetTimer() {
  stopTimer();
  state.remainingSeconds = state.pomodoroDuration * 60;
  var displayEl = document.getElementById('timer-display');
  if (displayEl) displayEl.textContent = formatTimerDisplay(state.remainingSeconds);
}

/**
 * Notify the user that the timer has reached zero.
 * Attempts an AudioContext beep; falls back to window.alert.
 */
function notifyTimerComplete() {
  try {
    var AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) {
      var ctx = new AudioCtx();
      var oscillator = ctx.createOscillator();
      var gainNode = ctx.createGain();
      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(880, ctx.currentTime);
      gainNode.gain.setValueAtTime(0.5, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.5);
      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + 1.5);
      return;
    }
  } catch (e) {
    // AudioContext failed — fall through to alert
  }
  window.alert('Focus session complete! Time for a break.');
}

/* ============================================================
   Task 5 — To-Do List: Add and Display
   ============================================================ */

/**
 * Persist the current tasks array to localStorage.
 */
function persistTasks() {
  try {
    localStorage.setItem('dashboard_tasks', JSON.stringify(state.tasks));
  } catch (e) {
    // Storage unavailable — in-session only
  }
}

/**
 * Load tasks from localStorage into state.tasks.
 * Falls back to an empty array on any error.
 */
function loadTasks() {
  try {
    var raw = localStorage.getItem('dashboard_tasks');
    if (raw) {
      var parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        state.tasks = parsed;
        return;
      }
    }
  } catch (e) {
    // Fall through
  }
  state.tasks = [];
}

/**
 * Add a new task after validation.
 * Rejects empty/whitespace and case-insensitive duplicates among incomplete tasks.
 * @param {string} name
 */
function addTask(name) {
  var trimmed = name.trim();
  var errorEl = document.getElementById('task-error');

  if (!trimmed) {
    if (errorEl) errorEl.textContent = 'Task name cannot be empty.';
    return;
  }

  var lowerName = trimmed.toLowerCase();
  var isDuplicate = state.tasks.some(function (t) {
    return !t.completed && t.name.toLowerCase() === lowerName;
  });
  if (isDuplicate) {
    if (errorEl) errorEl.textContent = 'A task with that name already exists.';
    return;
  }

  if (errorEl) errorEl.textContent = '';

  var task = {
    id: generateId(),
    name: trimmed,
    completed: false,
    createdAt: Date.now()
  };
  state.tasks.push(task);
  persistTasks();
  renderTasks();
}

/**
 * Build and render the task list into #task-list.
 * Uses getSortedTasks(state.currentSort) for display order.
 */
function renderTasks() {
  var listEl = document.getElementById('task-list');
  if (!listEl) return;

  var sorted = getSortedTasks(state.currentSort);
  listEl.innerHTML = '';

  sorted.forEach(function (task) {
    var li = document.createElement('li');
    if (task.completed) li.classList.add('completed');

    // Task name span
    var nameSpan = document.createElement('span');
    nameSpan.className = 'task-name';
    nameSpan.textContent = task.name;

    // Complete toggle button
    var completeBtn = document.createElement('button');
    completeBtn.className = 'btn-icon';
    completeBtn.title = task.completed ? 'Mark incomplete' : 'Mark complete';
    completeBtn.setAttribute('aria-label', task.completed ? 'Mark incomplete' : 'Mark complete');
    completeBtn.textContent = task.completed ? '↩' : '✓';
    completeBtn.addEventListener('click', function () {
      toggleComplete(task.id);
    });

    // Edit button
    var editBtn = document.createElement('button');
    editBtn.className = 'btn-icon';
    editBtn.title = 'Edit task';
    editBtn.setAttribute('aria-label', 'Edit task');
    editBtn.textContent = '✎';
    editBtn.addEventListener('click', function () {
      activateEditMode(li, task);
    });

    // Delete button
    var deleteBtn = document.createElement('button');
    deleteBtn.className = 'btn-icon danger';
    deleteBtn.title = 'Delete task';
    deleteBtn.setAttribute('aria-label', 'Delete task');
    deleteBtn.textContent = '✕';
    deleteBtn.addEventListener('click', function () {
      deleteTask(task.id);
    });

    li.appendChild(nameSpan);
    li.appendChild(completeBtn);
    li.appendChild(editBtn);
    li.appendChild(deleteBtn);
    listEl.appendChild(li);
  });
}

/* ============================================================
   Task 6 — To-Do List: Edit
   ============================================================ */

/**
 * Update a task's name after validation.
 * Rejects empty/whitespace and case-insensitive duplicates against OTHER incomplete tasks.
 * @param {string} id
 * @param {string} newName
 */
function editTask(id, newName) {
  var trimmed = newName.trim();
  if (!trimmed) {
    // Re-render to cancel edit mode and show nothing changed
    renderTasks();
    return;
  }

  var lowerName = trimmed.toLowerCase();
  var isDuplicate = state.tasks.some(function (t) {
    return t.id !== id && !t.completed && t.name.toLowerCase() === lowerName;
  });
  if (isDuplicate) {
    // Re-render to cancel; caller can show inline error if needed
    renderTasks();
    return;
  }

  var taskIndex = state.tasks.findIndex(function (t) { return t.id === id; });
  if (taskIndex !== -1) {
    state.tasks[taskIndex].name = trimmed;
    persistTasks();
  }
  renderTasks();
}

/**
 * Replace a task list item's display with an inline edit input + confirm/cancel.
 * @param {HTMLLIElement} li
 * @param {{id: string, name: string, completed: boolean, createdAt: number}} task
 */
function activateEditMode(li, task) {
  // Clear existing children
  li.innerHTML = '';

  var editInput = document.createElement('input');
  editInput.type = 'text';
  editInput.className = 'input';
  editInput.value = task.name;
  editInput.setAttribute('aria-label', 'Edit task name');
  editInput.style.flex = '1';

  var errorSpan = document.createElement('span');
  errorSpan.className = 'error-msg';
  errorSpan.style.fontSize = '0.8rem';

  var confirmBtn = document.createElement('button');
  confirmBtn.className = 'btn-icon';
  confirmBtn.title = 'Confirm edit';
  confirmBtn.setAttribute('aria-label', 'Confirm edit');
  confirmBtn.textContent = '✓';

  var cancelBtn = document.createElement('button');
  cancelBtn.className = 'btn-icon';
  cancelBtn.title = 'Cancel edit';
  cancelBtn.setAttribute('aria-label', 'Cancel edit');
  cancelBtn.textContent = '✗';

  function doConfirm() {
    var newName = editInput.value.trim();
    if (!newName) {
      errorSpan.textContent = 'Task name cannot be empty.';
      return;
    }
    var lowerName = newName.toLowerCase();
    var isDuplicate = state.tasks.some(function (t) {
      return t.id !== task.id && !t.completed && t.name.toLowerCase() === lowerName;
    });
    if (isDuplicate) {
      errorSpan.textContent = 'A task with that name already exists.';
      return;
    }
    editTask(task.id, newName);
  }

  confirmBtn.addEventListener('click', doConfirm);
  cancelBtn.addEventListener('click', function () { renderTasks(); });
  editInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') doConfirm();
    if (e.key === 'Escape') renderTasks();
  });

  li.appendChild(editInput);
  li.appendChild(errorSpan);
  li.appendChild(confirmBtn);
  li.appendChild(cancelBtn);
  editInput.focus();
  editInput.select();
}

/* ============================================================
   Task 7 — To-Do List: Complete and Delete
   ============================================================ */

/**
 * Toggle the completed state of a task.
 * @param {string} id
 */
function toggleComplete(id) {
  var task = state.tasks.find(function (t) { return t.id === id; });
  if (task) {
    task.completed = !task.completed;
    persistTasks();
    renderTasks();
  }
}

/**
 * Remove a task from the list.
 * @param {string} id
 */
function deleteTask(id) {
  state.tasks = state.tasks.filter(function (t) { return t.id !== id; });
  persistTasks();
  renderTasks();
}

/* ============================================================
   Task 8 — To-Do List: Sort
   ============================================================ */

/**
 * Return a sorted shallow copy of state.tasks without mutating the original.
 * @param {"default"|"alpha"|"completed-last"} order
 * @returns {Array}
 */
function getSortedTasks(order) {
  var copy = state.tasks.slice();
  if (order === 'alpha') {
    copy.sort(function (a, b) {
      return a.name.toLowerCase().localeCompare(b.name.toLowerCase());
    });
  } else if (order === 'completed-last') {
    copy.sort(function (a, b) {
      if (a.completed === b.completed) return 0;
      return a.completed ? 1 : -1;
    });
  } else {
    // "default" — insertion order by createdAt ascending
    copy.sort(function (a, b) { return a.createdAt - b.createdAt; });
  }
  return copy;
}

/**
 * Persist the selected sort option to localStorage.
 * @param {string} option
 */
function saveSortPreference(option) {
  try {
    localStorage.setItem('dashboard_sort', option);
  } catch (e) {
    // Storage unavailable
  }
}

/**
 * Read the saved sort preference from localStorage.
 * Defaults to "default".
 * @returns {string}
 */
function loadSortPreference() {
  try {
    return localStorage.getItem('dashboard_sort') || 'default';
  } catch (e) {
    return 'default';
  }
}

/* ============================================================
   Task 9 — Quick Links Panel
   ============================================================ */

/**
 * Return true iff the URL starts with "http://" or "https://".
 * @param {string} url
 * @returns {boolean}
 */
function validateUrl(url) {
  return typeof url === 'string' &&
    (url.startsWith('http://') || url.startsWith('https://'));
}

/**
 * Persist the current links array to localStorage.
 */
function persistLinks() {
  try {
    localStorage.setItem('dashboard_links', JSON.stringify(state.links));
  } catch (e) {
    // Storage unavailable
  }
}

/**
 * Load links from localStorage into state.links.
 * Falls back to an empty array on any error.
 */
function loadLinks() {
  try {
    var raw = localStorage.getItem('dashboard_links');
    if (raw) {
      var parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        state.links = parsed;
        return;
      }
    }
  } catch (e) {
    // Fall through
  }
  state.links = [];
}

/**
 * Add a new quick link after validation.
 * @param {string} label
 * @param {string} url
 */
function addLink(label, url) {
  var trimmedLabel = label.trim();
  var trimmedUrl = url.trim();
  var errorEl = document.getElementById('link-error');

  if (!trimmedLabel) {
    if (errorEl) errorEl.textContent = 'Link label cannot be empty.';
    return;
  }
  if (!validateUrl(trimmedUrl)) {
    if (errorEl) errorEl.textContent = 'URL must start with http:// or https://';
    return;
  }

  if (errorEl) errorEl.textContent = '';

  var link = {
    id: generateId(),
    label: trimmedLabel,
    url: trimmedUrl
  };
  state.links.push(link);
  persistLinks();
  renderLinks();
}

/**
 * Remove a quick link by ID.
 * @param {string} id
 */
function deleteLink(id) {
  state.links = state.links.filter(function (l) { return l.id !== id; });
  persistLinks();
  renderLinks();
}

/**
 * Build and render the links list into #links-list.
 */
function renderLinks() {
  var listEl = document.getElementById('links-list');
  if (!listEl) return;

  listEl.innerHTML = '';

  state.links.forEach(function (link) {
    var item = document.createElement('div');
    item.className = 'link-item';

    var linkBtn = document.createElement('button');
    linkBtn.className = 'link-btn';
    linkBtn.textContent = link.label;
    linkBtn.title = link.url;
    linkBtn.setAttribute('aria-label', 'Open ' + link.label);
    linkBtn.addEventListener('click', function () {
      window.open(link.url, '_blank', 'noopener,noreferrer');
    });

    var deleteBtn = document.createElement('button');
    deleteBtn.className = 'link-delete-btn';
    deleteBtn.textContent = '✕';
    deleteBtn.title = 'Remove link';
    deleteBtn.setAttribute('aria-label', 'Remove ' + link.label);
    deleteBtn.addEventListener('click', function () {
      deleteLink(link.id);
    });

    item.appendChild(linkBtn);
    item.appendChild(deleteBtn);
    listEl.appendChild(item);
  });
}

/* ============================================================
   Task 10 — Light / Dark Theme
   ============================================================ */

/**
 * Read the saved theme from localStorage.
 * Defaults to "light".
 * @returns {"light"|"dark"}
 */
function loadTheme() {
  try {
    var saved = localStorage.getItem('dashboard_theme');
    if (saved === 'dark' || saved === 'light') return saved;
  } catch (e) {
    // Fall through
  }
  return 'light';
}

/**
 * Apply a theme: set body[data-theme], persist, and update the toggle button label.
 * @param {"light"|"dark"} theme
 */
function applyTheme(theme) {
  document.body.dataset.theme = theme;
  try {
    localStorage.setItem('dashboard_theme', theme);
  } catch (e) {
    // Storage unavailable
  }
  var toggleBtn = document.getElementById('theme-toggle');
  if (toggleBtn) {
    if (theme === 'dark') {
      toggleBtn.textContent = '☀️ Light Mode';
    } else {
      toggleBtn.textContent = '🌙 Dark Mode';
    }
  }
}

/**
 * Read the current theme from the body dataset, flip it, and apply.
 */
function toggleTheme() {
  var current = document.body.dataset.theme || 'light';
  applyTheme(current === 'dark' ? 'light' : 'dark');
}

/* ============================================================
   Task 11 — Initialization
   ============================================================ */
document.addEventListener('DOMContentLoaded', function () {

  // 1. Load persisted data into state
  loadTasks();
  loadLinks();

  // 2. Apply saved theme (or default "light")
  applyTheme(loadTheme());

  // 3. Restore sort preference
  state.currentSort = loadSortPreference();
  var sortSelect = document.getElementById('sort-select');
  if (sortSelect) sortSelect.value = state.currentSort;

  // 4. Restore timer duration
  state.pomodoroDuration = loadDuration();
  state.remainingSeconds = state.pomodoroDuration * 60;
  var durationInput = document.getElementById('duration-input');
  if (durationInput) durationInput.value = state.pomodoroDuration;

  // 5. Restore saved name into the input field
  var savedName = loadName();
  var nameInput = document.getElementById('name-input');
  if (savedName && nameInput) nameInput.value = savedName;

  // 6. Initial renders
  renderGreeting();
  renderTasks();
  renderLinks();

  // 7. Start the clock (also calls renderGreeting on each tick)
  startClock();

  // ── Event Listeners ──────────────────────────────────────

  // Greeting — save name
  var saveNameBtn = document.getElementById('save-name-btn');
  if (saveNameBtn) {
    saveNameBtn.addEventListener('click', function () {
      var input = document.getElementById('name-input');
      if (input) saveName(input.value);
    });
  }
  if (nameInput) {
    nameInput.addEventListener('keypress', function (e) {
      if (e.key === 'Enter') saveName(nameInput.value);
    });
  }

  // Timer — start / stop / reset
  var startBtn = document.getElementById('start-btn');
  if (startBtn) startBtn.addEventListener('click', startTimer);

  var stopBtn = document.getElementById('stop-btn');
  if (stopBtn) stopBtn.addEventListener('click', stopTimer);

  var resetBtn = document.getElementById('reset-btn');
  if (resetBtn) resetBtn.addEventListener('click', resetTimer);

  // Timer — save duration
  var saveDurationBtn = document.getElementById('save-duration-btn');
  if (saveDurationBtn) {
    saveDurationBtn.addEventListener('click', function () {
      var input = document.getElementById('duration-input');
      if (input) saveDuration(input.value);
    });
  }

  // Timer — clear error on input change
  if (durationInput) {
    durationInput.addEventListener('input', function () {
      var errorEl = document.getElementById('timer-error');
      if (errorEl) errorEl.textContent = '';
    });
  }

  // To-Do — add task
  var addTaskBtn = document.getElementById('add-task-btn');
  var taskInput = document.getElementById('task-input');

  if (addTaskBtn) {
    addTaskBtn.addEventListener('click', function () {
      if (taskInput) {
        addTask(taskInput.value);
        if (!document.getElementById('task-error').textContent) {
          taskInput.value = '';
        }
      }
    });
  }
  if (taskInput) {
    taskInput.addEventListener('keypress', function (e) {
      if (e.key === 'Enter') {
        addTask(taskInput.value);
        var errorEl = document.getElementById('task-error');
        if (errorEl && !errorEl.textContent) {
          taskInput.value = '';
        }
      }
    });
    // Clear error on input change
    taskInput.addEventListener('input', function () {
      var errorEl = document.getElementById('task-error');
      if (errorEl) errorEl.textContent = '';
    });
  }

  // To-Do — sort
  if (sortSelect) {
    sortSelect.addEventListener('change', function () {
      state.currentSort = sortSelect.value;
      saveSortPreference(state.currentSort);
      renderTasks();
    });
  }

  // Quick Links — add link
  var addLinkBtn = document.getElementById('add-link-btn');
  var linkLabelInput = document.getElementById('link-label-input');
  var linkUrlInput = document.getElementById('link-url-input');

  if (addLinkBtn) {
    addLinkBtn.addEventListener('click', function () {
      var label = linkLabelInput ? linkLabelInput.value : '';
      var url = linkUrlInput ? linkUrlInput.value : '';
      addLink(label, url);
      var errorEl = document.getElementById('link-error');
      if (errorEl && !errorEl.textContent) {
        if (linkLabelInput) linkLabelInput.value = '';
        if (linkUrlInput) linkUrlInput.value = '';
      }
    });
  }

  // Quick Links — clear error on input change
  if (linkLabelInput) {
    linkLabelInput.addEventListener('input', function () {
      var errorEl = document.getElementById('link-error');
      if (errorEl) errorEl.textContent = '';
    });
  }
  if (linkUrlInput) {
    linkUrlInput.addEventListener('input', function () {
      var errorEl = document.getElementById('link-error');
      if (errorEl) errorEl.textContent = '';
    });
  }

  // Theme toggle
  var themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) themeToggle.addEventListener('click', toggleTheme);

  // Update the timer display to reflect the loaded duration
  var timerDisplay = document.getElementById('timer-display');
  if (timerDisplay) timerDisplay.textContent = formatTimerDisplay(state.remainingSeconds);
});
