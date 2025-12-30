let notes = [];
let editId = null;
const form = document.querySelector("#addNotesForm");
const textArea = document.querySelector("#noteText");
const list = document.querySelector("#notesList");
const submitBtn = form.querySelector("button");

let db;

// ----------------- IndexedDB Setup -----------------
const openDB = () => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("notesDB", 1);

    request.onupgradeneeded = (e) => {
      db = e.target.result;
      if (!db.objectStoreNames.contains("notes")) {
        db.createObjectStore("notes", { keyPath: "id" });
      }
    };

    request.onsuccess = (e) => {
      db = e.target.result;
      resolve(db);
    };

    request.onerror = (e) => reject(e);
  });
};

const saveNoteDB = (note) => {
  return new Promise((resolve, reject) => {
    const tx = db.transaction("notes", "readwrite");
    const store = tx.objectStore("notes");
    store.put(note);
    tx.oncomplete = () => resolve();
    tx.onerror = (e) => reject(e);
  });
};

const loadNotesDB = () => {
  return new Promise((resolve, reject) => {
    const tx = db.transaction("notes", "readonly");
    const store = tx.objectStore("notes");
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = (e) => reject(e);
  });
};

const deleteNoteDB = (id) => {
  return new Promise((resolve, reject) => {
    const tx = db.transaction("notes", "readwrite");
    const store = tx.objectStore("notes");
    store.delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = (e) => reject(e);
  });
};

// ----------------- App Functions -----------------
const createNote = (text) => ({
  id: Date.now(),
  text,
  createdAt: Date.now(),
});

// Render notes in DOM
const renderNotes = () => {
  if (!notes.length) {
    list.innerHTML = "<li>No notes yet</li>";
    return;
  }

  list.innerHTML = "";
  const frag = document.createDocumentFragment();

  notes.forEach((note) => {
    const li = document.createElement("li");
    li.dataset.id = note.id;

    li.textContent = note.text + " "; // space for buttons

    const deleteBtn = document.createElement("button");
    const editBtn = document.createElement("button");

    deleteBtn.textContent = "Delete";
    deleteBtn.classList.add("delete-btn");

    editBtn.textContent = "Edit";
    editBtn.classList.add("edit-btn");

    li.appendChild(deleteBtn);
    li.appendChild(editBtn);
    frag.appendChild(li);
  });

  list.appendChild(frag);
};

// ----------------- Event Listeners -----------------
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const value = textArea.value.trim();
  if (!value) return;

  if (editId) {
    notes = notes.map((note) =>
      note.id === editId ? { ...note, text: value } : note
    );
    await saveNoteDB(notes.find((n) => n.id === editId));
    editId = null;
    submitBtn.textContent = "Add Note";
    form.classList.remove("editing");
  } else {
    const note = createNote(value);
    notes.push(note);
    await saveNoteDB(note);
  }

  renderNotes();
  textArea.value = "";
});

list.addEventListener("click", async (event) => {
  const li = event.target.closest("li");
  if (!li) return;
  const noteId = Number(li.dataset.id);

  if (event.target.matches(".delete-btn")) {
    notes = notes.filter((note) => note.id !== noteId);
    await deleteNoteDB(noteId);
    renderNotes();
  }

  if (event.target.matches(".edit-btn")) {
    const note = notes.find((note) => note.id === noteId);
    textArea.value = note.text;
    editId = note.id;
    submitBtn.textContent = "Update Note";
    form.classList.add("editing");
    textArea.focus();
  }
});

// ----------------- Initialize App -----------------
const init = async () => {
  await openDB();
  notes = await loadNotesDB();
  renderNotes();

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker
        .register("/sw.js")
        .then((reg) => console.log("Service Worker registered:", reg))
        .catch((err) => console.error("SW registration failed:", err));
    });
  }
};

init();
