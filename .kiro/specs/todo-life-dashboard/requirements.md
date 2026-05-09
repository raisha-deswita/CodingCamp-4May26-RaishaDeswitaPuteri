# Requirements Document

## Introduction

The To-Do List Life Dashboard is a client-side web application that helps users organize their day from a single browser page. It combines a live clock and greeting, a Pomodoro-style focus timer, a persistent to-do list, and a quick-links panel. All data is stored in the browser's Local Storage — no server or build step is required. The app can be used as a standalone web page or set as a browser new-tab homepage.

## Glossary

- **Dashboard**: The single-page web application described in this document.
- **User**: The person using the Dashboard in a browser.
- **Task**: A single to-do item that can be added, edited, completed, or deleted.
- **Task_List**: The collection of Tasks managed by the Dashboard.
- **Focus_Timer**: The countdown timer component based on the Pomodoro technique.
- **Quick_Links**: The panel of user-defined shortcut buttons that open external URLs.
- **Local_Storage**: The browser's `localStorage` API used for client-side persistence.
- **Greeting**: The time-aware welcome message displayed at the top of the Dashboard.
- **Theme**: The visual color scheme of the Dashboard (light or dark).
- **Pomodoro_Duration**: The configurable countdown length for the Focus_Timer, defaulting to 25 minutes.

---

## Requirements

### Requirement 1: Live Clock and Date Display

**User Story:** As a User, I want to see the current time and date at a glance, so that I can stay oriented throughout my day without switching tabs.

#### Acceptance Criteria

1. THE Dashboard SHALL display the current time in HH:MM:SS format, updated every second.
2. THE Dashboard SHALL display the current date in a human-readable format (e.g., "Monday, 14 July 2025").
3. WHEN the Dashboard page loads, THE Dashboard SHALL begin updating the clock immediately without requiring user interaction.

---

### Requirement 2: Time-Based Greeting with Custom Name

**User Story:** As a User, I want to see a personalized greeting based on the time of day, so that the Dashboard feels welcoming and relevant.

#### Acceptance Criteria

1. WHEN the local time is between 05:00 and 11:59, THE Greeting SHALL display "Good morning".
2. WHEN the local time is between 12:00 and 17:59, THE Greeting SHALL display "Good afternoon".
3. WHEN the local time is between 18:00 and 20:59, THE Greeting SHALL display "Good evening".
4. WHEN the local time is between 21:00 and 04:59, THE Greeting SHALL display "Good night".
5. WHERE a custom name has been saved by the User, THE Greeting SHALL append the saved name to the greeting message (e.g., "Good morning, Alex").
6. WHEN the User saves a new name, THE Dashboard SHALL persist the name in Local_Storage so that it is restored on subsequent page loads.
7. IF Local_Storage is unavailable, THEN THE Greeting SHALL display the greeting message without a name.

---

### Requirement 3: Focus Timer

**User Story:** As a User, I want a countdown timer I can start, stop, and reset, so that I can work in focused intervals and take structured breaks.

#### Acceptance Criteria

1. WHEN the Dashboard loads, THE Focus_Timer SHALL display the Pomodoro_Duration as MM:SS (e.g., "25:00").
2. WHEN the User activates the Start control, THE Focus_Timer SHALL begin counting down one second at a time.
3. WHILE the Focus_Timer is counting down, THE Focus_Timer SHALL update the displayed time every second.
4. WHEN the User activates the Stop control, THE Focus_Timer SHALL pause the countdown and retain the remaining time.
5. WHEN the User activates the Reset control, THE Focus_Timer SHALL stop the countdown and restore the display to the current Pomodoro_Duration.
6. WHEN the Focus_Timer reaches 00:00, THE Focus_Timer SHALL stop automatically and notify the User with a browser alert or audio cue.
7. WHERE the User has configured a custom Pomodoro_Duration, THE Focus_Timer SHALL use that duration as the starting value instead of 25 minutes.
8. WHEN the User saves a new Pomodoro_Duration, THE Dashboard SHALL persist the value in Local_Storage so that it is restored on subsequent page loads.
9. IF the User enters a Pomodoro_Duration less than 1 minute or greater than 120 minutes, THEN THE Focus_Timer SHALL reject the value and display an inline validation message.

---

### Requirement 4: To-Do List — Add and Display Tasks

**User Story:** As a User, I want to add tasks to a list, so that I can track everything I need to do today.

#### Acceptance Criteria

1. THE Task_List SHALL provide an input field and a submit control for adding new Tasks.
2. WHEN the User submits a non-empty task name, THE Task_List SHALL add the Task and display it immediately.
3. IF the User submits an empty or whitespace-only task name, THEN THE Task_List SHALL reject the submission and display an inline validation message.
4. IF the User submits a task name that is identical (case-insensitive) to an existing incomplete Task, THEN THE Task_List SHALL reject the submission and display a duplicate-warning message.
5. WHEN a Task is added, THE Task_List SHALL persist all Tasks to Local_Storage.
6. WHEN the Dashboard loads, THE Task_List SHALL restore all previously saved Tasks from Local_Storage and display them in their last-saved state.
7. IF Local_Storage is unavailable, THEN THE Task_List SHALL display an empty list and allow in-session task management without persistence.

---

### Requirement 5: To-Do List — Edit Tasks

**User Story:** As a User, I want to edit an existing task's name, so that I can correct mistakes or update what needs to be done.

#### Acceptance Criteria

1. WHEN the User activates the edit control on a Task, THE Task_List SHALL replace the task label with an editable input field pre-filled with the current task name.
2. WHEN the User confirms the edit, THE Task_List SHALL update the Task name and return to the display view.
3. IF the User confirms an edit with an empty or whitespace-only value, THEN THE Task_List SHALL reject the change and display an inline validation message.
4. IF the User confirms an edit with a name identical (case-insensitive) to another existing incomplete Task, THEN THE Task_List SHALL reject the change and display a duplicate-warning message.
5. WHEN a Task name is successfully updated, THE Task_List SHALL persist the updated Task list to Local_Storage.

---

### Requirement 6: To-Do List — Complete and Delete Tasks

**User Story:** As a User, I want to mark tasks as done and remove tasks I no longer need, so that I can keep my list accurate and clutter-free.

#### Acceptance Criteria

1. WHEN the User activates the completion control on a Task, THE Task_List SHALL toggle the Task's completed state and apply a visual distinction (e.g., strikethrough) to completed Tasks.
2. WHEN the User activates the delete control on a Task, THE Task_List SHALL remove the Task from the list immediately.
3. WHEN a Task's state changes (completed or deleted), THE Task_List SHALL persist the updated Task list to Local_Storage.

---

### Requirement 7: To-Do List — Sort Tasks

**User Story:** As a User, I want to sort my task list, so that I can view tasks in a meaningful order.

#### Acceptance Criteria

1. THE Task_List SHALL provide a sort control with at least the following options: default (insertion order), alphabetical A–Z, and completed-last.
2. WHEN the User selects a sort option, THE Task_List SHALL reorder the displayed Tasks according to the selected option without altering the underlying stored order.
3. WHEN the Dashboard loads, THE Task_List SHALL restore the last-selected sort option from Local_Storage.

---

### Requirement 8: Quick Links Panel

**User Story:** As a User, I want to save shortcut buttons to my favorite websites, so that I can open them quickly without typing URLs.

#### Acceptance Criteria

1. THE Quick_Links panel SHALL provide controls for adding a new link with a label and a URL.
2. WHEN the User submits a new link, THE Quick_Links panel SHALL validate that the URL begins with `http://` or `https://`.
3. IF the URL does not begin with `http://` or `https://`, THEN THE Quick_Links panel SHALL reject the submission and display an inline validation message.
4. IF the label field is empty or whitespace-only, THEN THE Quick_Links panel SHALL reject the submission and display an inline validation message.
5. WHEN a valid link is added, THE Quick_Links panel SHALL display it as a clickable button that opens the URL in a new browser tab.
6. WHEN the User activates a Quick_Links button, THE Dashboard SHALL open the associated URL in a new browser tab.
7. WHEN the User activates the delete control on a Quick_Link, THE Quick_Links panel SHALL remove that link immediately.
8. WHEN Quick_Links are added or removed, THE Quick_Links panel SHALL persist the updated link list to Local_Storage.
9. WHEN the Dashboard loads, THE Quick_Links panel SHALL restore all previously saved links from Local_Storage.

---

### Requirement 9: Light / Dark Theme

**User Story:** As a User, I want to switch between a light and dark color scheme, so that I can use the Dashboard comfortably in different lighting conditions.

#### Acceptance Criteria

1. THE Dashboard SHALL provide a toggle control for switching between light and dark Theme.
2. WHEN the User activates the theme toggle, THE Dashboard SHALL apply the selected Theme to all visible components immediately.
3. WHEN the User selects a Theme, THE Dashboard SHALL persist the selection in Local_Storage.
4. WHEN the Dashboard loads, THE Dashboard SHALL restore the last-saved Theme from Local_Storage.
5. IF no Theme preference has been saved, THEN THE Dashboard SHALL apply the light Theme by default.

---

### Requirement 10: File and Code Structure

**User Story:** As a developer, I want the project to follow a clear folder structure, so that the codebase is easy to navigate and maintain.

#### Acceptance Criteria

1. THE Dashboard SHALL be implemented using exactly one HTML file, one CSS file located in a `css/` directory, and one JavaScript file located in a `js/` directory.
2. THE Dashboard SHALL use only HTML, CSS, and vanilla JavaScript — no external frameworks, libraries, or build tools are required.
3. THE Dashboard SHALL function correctly when opened directly in a browser as a local file (i.e., via `file://` protocol) without requiring a web server.
4. THE Dashboard SHALL be compatible with current stable releases of Chrome, Firefox, Edge, and Safari.
