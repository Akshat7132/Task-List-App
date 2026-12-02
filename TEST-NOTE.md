# Milestone 3 — Test Note

## What I changed
- Connected the task form so nonblank task text can be added.
- Added a Delete button for every task.
- Added `saveTasks()` and `loadTasks()` helpers using browser `localStorage`.
- Restored saved tasks when the page loads, including after a refresh.
- Added responsive styling for narrow screens.

## Tests run
The included dependency-free test harness was run with `node tests/behavior-tests.js`. **All 9 behavior checks passed:**

1. Initial page displays an empty list.
2. Empty and whitespace-only input is rejected.
3. A normal task can be added.
4. The task is written to browser storage.
5. The saved task is restored when the app is initialized again (refresh simulation).
6. The Delete action removes the selected task.
7. Deletion is saved to storage.
8. Malformed saved data is handled safely.
9. Task text is rendered as text rather than HTML.

## What I learned
I learned how to handle form submissions in JavaScript and use `localStorage` to keep a simple task list available after refreshing the browser.

## Implementation note
The original EdBytes starter ZIP was not retrievable in this environment, so this is a standalone implementation of the published requirements. The storage helpers in `app.js` implement the same save/load behavior, but they have not been confirmed to match any helper supplied inside the original starter pack. The browser UI should be opened locally once before submission to confirm it renders as expected on your device.
