# Implementation Tasks: To-Do Life Dashboard

## Task List

- [x] 1. Project scaffold and HTML structure
  - [x] 1.1 Create `index.html` with semantic HTML structure: sections for clock/date, greeting, focus timer, to-do list, and quick links; link `css/style.css` and `js/script.js`
  - [x] 1.2 Create `css/style.css` with CSS custom properties for light/dark theming (`data-theme` attribute on `<body>`), base layout (CSS Grid or Flexbox), and component styles
  - [x] 1.3 Create `js/script.js` with the top-level state object and `DOMContentLoaded` initialization entry point

- [x] 2. Clock and Date Display (Requirement 1)
  - [x] 2.1 Implement `formatTime(date)` → returns `"HH:MM:SS"` string with zero-padded values
  - [x] 2.2 Implement `formatDate(date)` → returns `"Weekday, DD Month YYYY"` string using `Intl.DateTimeFormat` or manual lookup arrays
  - [x] 2.3 Implement `updateClock()` that reads `new Date()`, calls both formatters, and writes results to `#clock` and `#date` DOM elements
  - [x] 2.4 Implement `startClock()` that calls `updateClock()` immediately then sets a 1000 ms interval

- [x] 3. Greeting Component (Requirement 2)
  - [x] 3.1 Implement `getGreetingPhrase(hour)` → maps integer hour [0–23] to one of four greeting strings per the defined ranges
  - [x] 3.2 Implement `loadName()` → reads `dashboard_name` from `localStorage` inside a `try/catch`; returns `""` on failure
  - [x] 3.3 Implement `saveName(name)` → writes trimmed name to `localStorage`; calls `renderGreeting()`
  - [x] 3.4 Implement `renderGreeting()` → composes phrase from current hour + saved name, writes to `#greeting`
  - [x] 3.5 Wire up `#save-name-btn` click handler and `#name-input` to call `saveName()`

- [x] 4. Focus Timer (Requirement 3)
  - [x] 4.1 Implement `loadDuration()` → reads `dashboard_duration` from `localStorage`; defaults to `25`
  - [x] 4.2 Implement `saveDuration(minutes)` → validates integer in [1, 120]; on success persists to `localStorage` and resets timer; on failure shows inline error in `#timer-error`
  - [x] 4.3 Implement `formatTimerDisplay(totalSeconds)` → returns `"MM:SS"` string
  - [x] 4.4 Implement `startTimer()` → sets a 1000 ms interval that calls `timerTick()` each second; updates `#timer-display`
  - [x] 4.5 Implement `timerTick()` → decrements remaining seconds; calls `notifyTimerComplete()` and clears interval when reaching 0
  - [x] 4.6 Implement `stopTimer()` → clears the interval without changing remaining seconds
  - [x] 4.7 Implement `resetTimer()` → clears interval, restores remaining seconds to `pomodoroDuration * 60`, updates display
  - [x] 4.8 Implement `notifyTimerComplete()` → fires `window.alert` or an `AudioContext` beep
  - [x] 4.9 Wire up `#start-btn`, `#stop-btn`, `#reset-btn`, `#save-duration-btn` click handlers

- [x] 5. To-Do List — Add and Display (Requirement 4)
  - [x] 5.1 Implement `persistTasks()` → `JSON.stringify` the tasks array into `localStorage` key `dashboard_tasks` inside a `try/catch`
  - [x] 5.2 Implement `loadTasks()` → parses `dashboard_tasks` from `localStorage`; populates in-memory `tasks` array; silently falls back to `[]` on error
  - [x] 5.3 Implement `addTask(name)` → trims input; rejects empty/whitespace (shows `#task-error`); rejects case-insensitive duplicate among incomplete tasks; creates Task object with `id`, `name`, `completed: false`, `createdAt`; appends to array; calls `persistTasks()` and `renderTasks()`
  - [x] 5.4 Implement `renderTasks()` → calls `getSortedTasks(currentSort)`, builds `<li>` elements with task name, complete toggle, edit button, delete button; writes to `#task-list`
  - [x] 5.5 Wire up `#add-task-btn` click and `#task-input` Enter keypress to call `addTask()`; clear `#task-error` on input change

- [x] 6. To-Do List — Edit Tasks (Requirement 5)
  - [x] 6.1 Implement `editTask(id, newName)` → trims input; rejects empty/whitespace; rejects case-insensitive duplicate against other incomplete tasks; updates task name in array; calls `persistTasks()` and `renderTasks()`
  - [x] 6.2 In `renderTasks()`, wire edit button to replace task label with a pre-filled `<input>` and confirm/cancel controls; confirm calls `editTask()`

- [x] 7. To-Do List — Complete and Delete (Requirement 6)
  - [x] 7.1 Implement `toggleComplete(id)` → flips `completed` boolean on the matching task; calls `persistTasks()` and `renderTasks()`
  - [x] 7.2 Implement `deleteTask(id)` → removes task from array; calls `persistTasks()` and `renderTasks()`
  - [x] 7.3 In `renderTasks()`, apply a `completed` CSS class (strikethrough) to completed task items; wire complete toggle and delete button handlers

- [x] 8. To-Do List — Sort (Requirement 7)
  - [x] 8.1 Implement `getSortedTasks(order)` → returns a sorted shallow copy of the tasks array for `"default"` (insertion order by `createdAt`), `"alpha"` (A–Z by name), and `"completed-last"` (incomplete first, then complete); never mutates the source array
  - [x] 8.2 Implement `saveSortPreference(option)` → persists to `localStorage` key `dashboard_sort`
  - [x] 8.3 Implement `loadSortPreference()` → reads from `localStorage`; defaults to `"default"`
  - [x] 8.4 Wire `#sort-select` change handler to update `currentSort`, call `saveSortPreference()`, and call `renderTasks()`

- [x] 9. Quick Links Panel (Requirement 8)
  - [x] 9.1 Implement `validateUrl(url)` → returns `true` iff `url` starts with `"http://"` or `"https://"`
  - [x] 9.2 Implement `persistLinks()` → `JSON.stringify` links array into `localStorage` key `dashboard_links` inside a `try/catch`
  - [x] 9.3 Implement `loadLinks()` → parses `dashboard_links` from `localStorage`; populates in-memory `links` array; falls back to `[]` on error
  - [x] 9.4 Implement `addLink(label, url)` → trims both fields; rejects whitespace-only label (shows `#link-error`); rejects invalid URL (shows `#link-error`); creates Link object with `id`, `label`, `url`; appends to array; calls `persistLinks()` and `renderLinks()`
  - [x] 9.5 Implement `deleteLink(id)` → removes link from array; calls `persistLinks()` and `renderLinks()`
  - [x] 9.6 Implement `renderLinks()` → builds `<button>` elements that call `window.open(url, "_blank")` on click, each with a delete control; writes to `#links-list`
  - [x] 9.7 Wire `#add-link-btn` click handler to call `addLink()`; clear `#link-error` on input change

- [x] 10. Light / Dark Theme (Requirement 9)
  - [x] 10.1 Implement `loadTheme()` → reads `dashboard_theme` from `localStorage`; defaults to `"light"`
  - [x] 10.2 Implement `applyTheme(theme)` → sets `document.body.dataset.theme = theme`; persists to `localStorage`; updates `#theme-toggle` label/icon
  - [x] 10.3 Implement `toggleTheme()` → reads current theme, flips it, calls `applyTheme()`
  - [x] 10.4 Wire `#theme-toggle` click handler to call `toggleTheme()`
  - [x] 10.5 In CSS, define `:root` custom properties for light theme and `[data-theme="dark"]` overrides for dark theme; ensure all components use only these variables for colors

- [x] 11. Initialization and Integration
  - [x] 11.1 In the `DOMContentLoaded` handler, call `loadTasks()`, `loadLinks()`, `loadTheme()` → `applyTheme()`, `loadSortPreference()`, `loadDuration()`, `loadName()`, `renderGreeting()`, `renderTasks()`, `renderLinks()`, `startClock()`
  - [x] 11.2 Verify the app opens and functions correctly via `file://` protocol (no ES module imports, no fetch calls, no server-required APIs)
  - [x] 11.3 Verify all `localStorage` reads/writes are wrapped in `try/catch` for graceful degradation in private browsing or when storage is full

- [x] 12. Property-Based Tests (Design Correctness Properties)
  - [x] 12.1 Write property test for Property 1: `getGreetingPhrase` covers all hours — for any integer in [0,23], result is one of the four valid greeting strings
  - [x] 12.2 Write property test for Property 2: greeting name round-trip — `saveName(name)` then `loadName()` returns the same string
  - [x] 12.3 Write property test for Property 3: timer display format — `formatTimerDisplay(s)` for any s in [0,7199] matches `MM:SS` regex
  - [x] 12.4 Write property test for Property 4: timer duration validation — `saveDuration(d)` accepts iff d ∈ [1,120]
  - [x] 12.5 Write property test for Property 5: task addition round-trip — `addTask(name)` then `loadTasks()` contains the task
  - [x] 12.6 Write property test for Property 6: whitespace task rejection — any whitespace-only string is rejected by `addTask`
  - [x] 12.7 Write property test for Property 7: case-insensitive duplicate rejection — duplicate names (any case) rejected by `addTask` and `editTask`
  - [x] 12.8 Write property test for Property 8: sort does not mutate stored order — `getSortedTasks(option)` never mutates the source array
  - [x] 12.9 Write property test for Property 9: sort preference round-trip — `saveSortPreference` then `loadSortPreference` returns same value
  - [x] 12.10 Write property test for Property 10: URL validation — `validateUrl(url)` returns true iff url starts with `http://` or `https://`
  - [x] 12.11 Write property test for Property 11: quick links round-trip — `addLink` then `loadLinks` contains the link
  - [x] 12.12 Write property test for Property 12: theme round-trip — `applyTheme(theme)` then `loadTheme()` returns same theme
