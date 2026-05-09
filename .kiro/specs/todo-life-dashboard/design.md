# Design Document: To-Do Life Dashboard

## Overview

The To-Do Life Dashboard is a single-page, client-side web application delivered as three static files: `index.html`, `css/style.css`, and `js/script.js`. It requires no server, no build step, and no external dependencies — it runs directly from the filesystem via the `file://` protocol.

The application is composed of five independent UI panels rendered on one page:

1. **Clock & Date** — live time and date display
2. **Greeting** — time-aware, personalized welcome message
3. **Focus Timer** — configurable Pomodoro countdown
4. **To-Do List** — full CRUD task management with sorting
5. **Quick Links** — user-defined shortcut buttons

All user data (tasks, links, name, timer duration, theme, sort preference) is persisted to `localStorage`. The app is designed to be set as a browser new-tab homepage.

---

## Architecture

The application follows a simple **Model → View → Controller** pattern implemented entirely in vanilla JavaScript within a single `script.js` file. There are no modules, bundlers, or frameworks.

```
┌─────────────────────────────────────────────────────────┐
│                        index.html                        │
│  (static structure, semantic HTML, links CSS + JS)       │
└──────────────────────┬──────────────────────────────────┘
                       │ DOM
┌──────────────────────▼──────────────────────────────────┐
│                      script.js                           │
│                                                          │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────────┐  │
│  │    State     │  │  Controller  │  │     View      │  │
│  │  (in-memory  │◄─┤  (event      ├─►│  (DOM render  │  │
│  │  + localStorage)│  handlers)   │  │   functions)  │  │
│  └──────────────┘  └──────────────┘  └───────────────┘  │
└─────────────────────────────────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────────┐
│                      style.css                           │
│  (CSS custom properties for theming, layout, components) │
└─────────────────────────────────────────────────────────┘
```

### Key Architectural Decisions

- **No modules**: All JS lives in one file to support `file://` protocol without CORS issues from ES module imports.
- **CSS custom properties for theming**: `data-theme="light"|"dark"` attribute on `<body>` switches the entire palette via CSS variable overrides — no JS class toggling per element.
- **Interval-based clock**: A single `setInterval` at 1000 ms drives both the clock display and the greeting recalculation.
- **Immutable stored order**: Sorting is a pure display operation — the underlying `tasks` array always preserves insertion order; a sorted copy is used for rendering.

---

## Components and Interfaces

### 1. Clock & Date Component

**HTML anchor**: `#clock` (time display), `#date` (date display)

**Responsibilities**:
- Display current time as `HH:MM:SS`, updated every second
- Display current date as `"Weekday, DD Month YYYY"` (e.g., `"Monday, 14 July 2025"`)
- Start immediately on page load

**Key functions**:
```
updateClock()          → void   — reads Date(), formats, writes to DOM
startClock()           → void   — calls updateClock() then setInterval(updateClock, 1000)
formatTime(date)       → string — returns "HH:MM:SS"
formatDate(date)       → string — returns "Weekday, DD Month YYYY"
```

---

### 2. Greeting Component

**HTML anchor**: `#greeting` (message), `#name-input` (text field), `#save-name-btn`

**Responsibilities**:
- Derive greeting phrase from current hour
- Append saved user name if present
- Persist name to `localStorage`
- Gracefully degrade if `localStorage` is unavailable

**Key functions**:
```
getGreetingPhrase(hour)  → string  — maps hour → "Good morning/afternoon/evening/night"
renderGreeting()         → void    — composes phrase + name, writes to DOM
saveName(name)           → void    — persists to localStorage, re-renders
loadName()               → string  — reads from localStorage, returns "" on failure
```

**Greeting hour ranges**:
| Range | Phrase |
|---|---|
| 05:00–11:59 | Good morning |
| 12:00–17:59 | Good afternoon |
| 18:00–20:59 | Good evening |
| 21:00–04:59 | Good night |

---

### 3. Focus Timer Component

**HTML anchor**: `#timer-display`, `#start-btn`, `#stop-btn`, `#reset-btn`, `#duration-input`, `#save-duration-btn`, `#timer-error`

**Responsibilities**:
- Display remaining time as `MM:SS`
- Start, stop, reset countdown
- Notify user on completion (browser `alert` or `AudioContext` beep)
- Validate and persist custom duration (1–120 minutes)

**Key functions**:
```
startTimer()             → void   — sets interval, updates display each second
stopTimer()              → void   — clears interval, retains remaining time
resetTimer()             → void   — clears interval, restores to pomodoroDuration
timerTick()              → void   — decrements remaining, checks for 00:00
notifyTimerComplete()    → void   — fires alert or audio cue
saveDuration(minutes)    → void   — validates, persists, resets timer
loadDuration()           → number — reads from localStorage, defaults to 25
formatTimerDisplay(secs) → string — returns "MM:SS"
```

**Validation rule**: duration must be an integer in [1, 120].

---

### 4. To-Do List Component

**HTML anchor**: `#task-input`, `#add-task-btn`, `#task-list` (ul), `#sort-select`, `#task-error`

**Responsibilities**:
- Add, edit, complete, delete tasks
- Validate: non-empty, no case-insensitive duplicate among incomplete tasks
- Sort display without mutating stored order
- Persist full task array to `localStorage`

**Key functions**:
```
addTask(name)            → void   — validates, creates Task object, appends, persists, renders
editTask(id, newName)    → void   — validates, updates task in array, persists, renders
toggleComplete(id)       → void   — flips completed flag, persists, renders
deleteTask(id)           → void   — removes from array, persists, renders
getSortedTasks(order)    → Task[] — returns sorted copy of tasks array
renderTasks()            → void   — builds DOM from getSortedTasks(currentSort)
persistTasks()           → void   — JSON.stringify tasks → localStorage
loadTasks()              → void   — parses localStorage, populates tasks array
saveSortPreference(opt)  → void   — persists sort option to localStorage
loadSortPreference()     → string — reads sort option, defaults to "default"
```

**Duplicate check**: case-insensitive trim comparison against all tasks where `completed === false`.

---

### 5. Quick Links Component

**HTML anchor**: `#link-label-input`, `#link-url-input`, `#add-link-btn`, `#links-list`, `#link-error`

**Responsibilities**:
- Add and delete quick-link entries
- Validate: label non-empty, URL starts with `http://` or `https://`
- Open links in new tab
- Persist link array to `localStorage`

**Key functions**:
```
addLink(label, url)      → void   — validates, creates Link object, appends, persists, renders
deleteLink(id)           → void   — removes from array, persists, renders
renderLinks()            → void   — builds DOM buttons from links array
persistLinks()           → void   — JSON.stringify links → localStorage
loadLinks()              → void   — parses localStorage, populates links array
validateUrl(url)         → boolean — returns true if url starts with http:// or https://
```

---

### 6. Theme Component

**HTML anchor**: `#theme-toggle`

**Responsibilities**:
- Toggle `data-theme` attribute on `<body>` between `"light"` and `"dark"`
- Persist selection to `localStorage`
- Restore on load; default to `"light"`

**Key functions**:
```
applyTheme(theme)        → void   — sets body[data-theme], updates toggle label
toggleTheme()            → void   — flips current theme, persists, applies
loadTheme()              → string — reads from localStorage, defaults to "light"
```

---

## Data Models

All data is stored in `localStorage` as JSON strings under the following keys:

### `dashboard_tasks` — Task[]

```js
// Task object
{
  id: string,          // crypto.randomUUID() or Date.now().toString()
  name: string,        // trimmed task description
  completed: boolean,  // false = pending, true = done
  createdAt: number    // Date.now() timestamp, used for insertion-order sort
}
```

### `dashboard_links` — Link[]

```js
// Link object
{
  id: string,   // unique identifier
  label: string, // display text for the button
  url: string    // full URL starting with http:// or https://
}
```

### `dashboard_name` — string

Plain string value. The user's display name for the greeting.

### `dashboard_duration` — number (string in storage)

Integer minutes for the Pomodoro duration. Stored as `"25"` by default.

### `dashboard_theme` — `"light"` | `"dark"`

String value representing the active theme.

### `dashboard_sort` — `"default"` | `"alpha"` | `"completed-last"`

String value representing the active sort option.

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Greeting phrase covers all hours

*For any* integer hour in [0, 23], `getGreetingPhrase(hour)` SHALL return exactly one of "Good morning", "Good afternoon", "Good evening", or "Good night" — the ranges are exhaustive and non-overlapping.

**Validates: Requirements 2.1, 2.2, 2.3, 2.4**

---

### Property 2: Greeting name round-trip

*For any* non-empty string `name`, calling `saveName(name)` followed by `loadName()` SHALL return the same string.

**Validates: Requirements 2.5, 2.6**

---

### Property 3: Timer display format

*For any* integer number of seconds `s` in [0, 7199] (0 to 119:59), `formatTimerDisplay(s)` SHALL return a string matching the pattern `MM:SS` where MM ∈ [00, 119] and SS ∈ [00, 59].

**Validates: Requirements 3.1, 3.3**

---

### Property 4: Timer duration validation

*For any* integer `d`, `saveDuration(d)` SHALL accept the value if and only if `d` is in [1, 120]; values outside this range SHALL be rejected with a validation message and the stored duration SHALL remain unchanged.

**Validates: Requirements 3.7, 3.8, 3.9**

---

### Property 5: Task addition round-trip

*For any* valid (non-empty, non-duplicate) task name, calling `addTask(name)` followed by `loadTasks()` (after a simulated page reload) SHALL result in the task list containing a task with that name.

**Validates: Requirements 4.2, 4.5, 4.6**

---

### Property 6: Empty and whitespace task rejection

*For any* string composed entirely of whitespace characters (including the empty string), `addTask(name)` SHALL reject the submission and the task list length SHALL remain unchanged.

**Validates: Requirements 4.3**

---

### Property 7: Case-insensitive duplicate rejection

*For any* existing incomplete task with name `n`, attempting to add or edit a task to a name `m` where `m.trim().toLowerCase() === n.trim().toLowerCase()` SHALL be rejected and the task list SHALL remain unchanged.

**Validates: Requirements 4.4, 5.4**

---

### Property 8: Sort does not mutate stored order

*For any* task list and any sort option, calling `getSortedTasks(option)` SHALL return a sorted copy while the underlying `tasks` array preserves its original insertion order.

**Validates: Requirements 7.2**

---

### Property 9: Sort preference round-trip

*For any* valid sort option string, calling `saveSortPreference(option)` followed by `loadSortPreference()` SHALL return the same option string.

**Validates: Requirements 7.3**

---

### Property 10: Quick link URL validation

*For any* string `url`, `validateUrl(url)` SHALL return `true` if and only if `url` starts with `"http://"` or `"https://"`.

**Validates: Requirements 8.2, 8.3**

---

### Property 11: Quick links round-trip

*For any* valid link (non-empty label, valid URL), calling `addLink(label, url)` followed by `loadLinks()` SHALL result in the links array containing a link with that label and URL.

**Validates: Requirements 8.5, 8.8, 8.9**

---

### Property 12: Theme round-trip

*For any* theme value in `{"light", "dark"}`, calling `applyTheme(theme)` followed by `loadTheme()` SHALL return the same theme value.

**Validates: Requirements 9.3, 9.4**

---

## Error Handling

| Scenario | Handling |
|---|---|
| `localStorage` unavailable (private browsing, quota exceeded) | Wrap all `localStorage` reads/writes in `try/catch`; app continues in-session without persistence; no crash |
| Empty task name submitted | Inline validation message shown near input; submission blocked |
| Duplicate task name (case-insensitive) | Inline duplicate-warning message shown; submission blocked |
| Invalid timer duration (< 1 or > 120) | Inline validation message shown; stored duration unchanged |
| Invalid quick-link URL (no http/https prefix) | Inline validation message shown; link not added |
| Empty quick-link label | Inline validation message shown; link not added |
| `crypto.randomUUID()` unavailable (old browsers) | Fall back to `Date.now().toString() + Math.random()` for ID generation |

All inline validation messages are cleared when the user next modifies the relevant input field.

---

## Testing Strategy

### Approach

Because this is a pure client-side vanilla JS application with no build step, tests are written as standalone HTML/JS test files that can be opened in a browser or run with a headless browser runner. The recommended library is **fast-check** (loaded via CDN) for property-based tests, paired with a minimal assertion helper for unit tests.

> Note: The constraint of only three deliverable files (`index.html`, `css/style.css`, `js/script.js`) applies to the production app. Test files are development artifacts and are not part of the deliverable.

### Unit Tests (Example-Based)

Focus on specific scenarios and edge cases:

- Clock formatting: `formatTime` and `formatDate` with known `Date` objects
- Greeting: boundary hours (5, 12, 18, 21, 0, 4) map to correct phrases
- Timer: `formatTimerDisplay(0)` → `"00:00"`, `formatTimerDisplay(1500)` → `"25:00"`
- Task: adding, editing, completing, deleting with concrete examples
- Quick links: valid and invalid URL examples
- Theme: toggle switches between light and dark

### Property-Based Tests (fast-check via CDN)

Each property test runs a minimum of **100 iterations**. Each test is tagged with a comment referencing the design property.

| Property | Test Description |
|---|---|
| Property 1 | `fc.integer({min:0, max:23})` → `getGreetingPhrase` returns one of four valid strings |
| Property 2 | `fc.string({minLength:1})` → `saveName` then `loadName` round-trip |
| Property 3 | `fc.integer({min:0, max:7199})` → `formatTimerDisplay` matches `MM:SS` regex |
| Property 4 | `fc.integer()` → `saveDuration` accepts iff in [1,120] |
| Property 5 | `fc.string({minLength:1})` (non-whitespace) → `addTask` then `loadTasks` round-trip |
| Property 6 | `fc.string()` filtered to whitespace-only → `addTask` rejects, list unchanged |
| Property 7 | `fc.string({minLength:1})` → duplicate (case-insensitive) rejected |
| Property 8 | `fc.array(taskArbitrary)` + `fc.constantFrom(sortOptions)` → `getSortedTasks` doesn't mutate source |
| Property 9 | `fc.constantFrom(sortOptions)` → `saveSortPreference` then `loadSortPreference` round-trip |
| Property 10 | `fc.string()` → `validateUrl` returns true iff starts with `http://` or `https://` |
| Property 11 | `fc.string({minLength:1})` + valid URL → `addLink` then `loadLinks` round-trip |
| Property 12 | `fc.constantFrom("light","dark")` → `applyTheme` then `loadTheme` round-trip |

**Tag format**: `// Feature: todo-life-dashboard, Property N: <property_text>`

### Integration / Smoke Tests

- Open `index.html` in each target browser (Chrome, Firefox, Edge, Safari) and verify:
  - Clock ticks every second
  - Theme toggle applies immediately
  - Tasks and links survive a page reload (localStorage persistence)
  - Timer alert fires at 00:00
  - Quick-link buttons open correct URLs in new tabs
