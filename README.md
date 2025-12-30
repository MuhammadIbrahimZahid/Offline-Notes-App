```markdown
# Offline Notes App

A simple **offline-first notes web app** built with HTML, CSS, and JavaScript.  
Users can **add, edit, and delete notes**, and the app works offline using a **Service Worker**. Notes persist between sessions using **localStorage** (or can be upgraded to IndexedDB for larger apps).

---

## Features

- Add notes (text only)
- Edit and delete notes
- Offline support with **Service Worker**
- Caches HTML, CSS, JS for instant offline loading
- Data persistence via localStorage

---

## File Structure
```

offline-notes-app/
│
├─ index.html # Main HTML file
├─ style.css # Styles
├─ script.js # Main JS logic
├─ sw.js # Service Worker for offline caching
└─ README.md # This documentation

````

---

## How It Works

### 1. Notes Storage

- Notes are stored in a JavaScript array in memory.
- Persisted in **localStorage**:

```js
localStorage.setItem("notes", JSON.stringify(notes));
````

- Each note has a unique ID (`Date.now()`), text, and timestamp (`createdAt`).

---

### 2. Adding Notes

- The form listens for `submit` events and prevents default page reload.
- Text is trimmed, and empty notes are ignored.
- New notes are pushed into the array and saved to localStorage.
- Notes are rendered dynamically in the DOM:

```js
notes.forEach((note) => {
  const li = document.createElement("li");
  li.dataset.id = note.id;
  li.textContent = note.text;

  const deleteBtn = document.createElement("button");
  deleteBtn.textContent = "Delete";
  deleteBtn.classList.add("delete-btn");

  const editBtn = document.createElement("button");
  editBtn.textContent = "Edit";
  editBtn.classList.add("edit-btn");

  li.appendChild(deleteBtn);
  li.appendChild(editBtn);
  list.appendChild(li);
});
```

---

### 3. Editing & Deleting Notes

- **Event delegation** is used to handle clicks on Edit/Delete buttons.
- Delete removes a note from the array and updates localStorage.
- Edit loads the note text into the textarea for updating.

```js
list.addEventListener("click", (event) => {
  const li = event.target.closest("li");
  const noteId = Number(li.dataset.id);

  if (event.target.matches(".delete-btn")) {
    notes = notes.filter((note) => note.id !== noteId);
    saveNotes();
    renderNotes();
  }

  if (event.target.matches(".edit-btn")) {
    const note = notes.find((note) => note.id === noteId);
    textArea.value = note.text;
    editId = note.id;
    submitBtn.textContent = "Update Note";
  }
});
```

---

### 4. Service Worker (Offline Support)

The **Service Worker** caches essential files so the app loads offline.

#### Registration (in `script.js`):

```js
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js")
      .then((reg) => console.log("Service Worker registered:", reg))
      .catch((err) => console.error("SW registration failed:", err));
  });
}
```

#### sw.js Example:

```js
const CACHE_NAME = "notes-app-v1";
const ASSETS_TO_CACHE = ["/", "/index.html", "/style.css", "/script.js"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
  );
});

self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((resp) => resp || fetch(event.request))
  );
});
```

**How it works:**

1. `install` caches the files.
2. `fetch` intercepts network requests:

   - Returns cached files if available
   - Otherwise fetches from network

3. App works offline for cached files.

---

### 5. Tips & Best Practices

- Use `data-id` on `<li>` elements for identifying notes.
- Use `trim()` to avoid empty notes.
- Keep DOM queries cached in variables to improve performance.
- Event delegation is efficient for dynamic lists.
- Consider IndexedDB for future versions with large datasets.

---

### 6. Running the App

1. Clone this repo.
2. Serve the folder with a **local server** (Service Workers require localhost/HTTPS):

```bash
npx serve
```

3. Open the app in a modern browser.
4. Inspect DevTools → Application → Service Workers to see registration.
5. Turn off your internet and refresh — cached files still load.

---

### 7. References

- [MDN: Service Worker API](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)
- [MDN: Cache API](https://developer.mozilla.org/en-US/docs/Web/API/Cache)
- [EventTarget.closest()](https://developer.mozilla.org/en-US/docs/Web/API/Element/closest)
- [EventTarget.matches()](https://developer.mozilla.org/en-US/docs/Web/API/Element/matches)

---
