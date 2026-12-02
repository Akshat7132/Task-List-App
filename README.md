# EdBytes Milestone 3 — Small Task List

A small task list built with plain HTML, CSS and JavaScript. It supports adding nonblank tasks, deleting individual tasks, and saving/restoring the list with browser `localStorage`. It has no external runtime dependencies.

## Files
- `index.html` — page structure and task form
- `styles.css` — responsive page styling
- `app.js` — add, delete, render, and save/load logic
- `TEST-NOTE.md` — required test note and learning note
- `tests/behavior-tests.js` — dependency-free behavior checks

## Run locally
1. Extract the folder.
2. Open `index.html` in a modern browser.
3. Enter a task and select **Add task**.
4. Refresh the page; the task should still be listed.
5. Select **Delete** beside a task to remove it.

Tasks are stored in this browser on this device. They are not synced across devices.

## Run the included behavior tests
From this folder, run:

```bash
node tests/behavior-tests.js
```

## Note about the supplied starter
The EdBytes starter ZIP could not be retrieved in this workspace. This folder is a standalone implementation of the published requirements, not an edit of the original supplied starter files. Before final mentor submission, compare/adapt it to the downloaded starter pack if your mentor requires the exact starter files, or provide the ZIP so it can be integrated directly.
