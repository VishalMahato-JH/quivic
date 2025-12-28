console.log("tasks.js connected");

let currentUser = null;

const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");
const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");
const logoutBtn = document.getElementById("logoutBtn");

let allTasks = [];

/* AUTH GUARD */
auth.onAuthStateChanged(user => {
  if (!user) {
    window.location.href = "index.html";
  } else {
    currentUser = user;
    document.getElementById("userEmail").innerText =
      "Logged in as: " + user.email;
    listenTasks();
  }
});

/* ADD TASK */
addTaskBtn.addEventListener("click", () => {
  const title = taskInput.value.trim();
  if (!title) return;

  db.collection("users")
    .doc(currentUser.uid)
    .collection("tasks")
    .add({
      title,
      completed: false,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });

  taskInput.value = "";
});

/* REALTIME LISTENER */
function listenTasks() {
  db.collection("users")
    .doc(currentUser.uid)
    .collection("tasks")
    .orderBy("createdAt", "desc")
    .onSnapshot(snapshot => {
      allTasks = [];
      snapshot.forEach(doc => {
        allTasks.push({ id: doc.id, ...doc.data() });
      });
      renderTasks();
    });
}

/* RENDER TASKS */
function renderTasks() {
  const searchText = searchInput.value.toLowerCase();
  const filter = statusFilter.value;

  taskList.innerHTML = "";

  if (allTasks.length === 0) {
    taskList.innerHTML = `<li class="task empty">No tasks yet ✨</li>`;
    return;
  }

  allTasks
    .filter(task => task.title.toLowerCase().includes(searchText))
    .filter(task => {
      if (filter === "completed") return task.completed;
      if (filter === "pending") return !task.completed;
      return true;
    })
    .forEach(task => {
      const li = document.createElement("li");
      li.className = "task";

      li.innerHTML = `
        <label class="task-label">
          <input type="checkbox"
            ${task.completed ? "checked" : ""}
            onchange="toggleTask('${task.id}', ${task.completed})"
          />
          <span style="text-decoration:${task.completed ? "line-through" : "none"}">
            ${task.title}
          </span>
        </label>
        <button onclick="deleteTask('${task.id}')">Delete</button>
      `;

      taskList.appendChild(li);
    });
}

/* TOGGLE TASK */
function toggleTask(id, status) {
  db.collection("users")
    .doc(currentUser.uid)
    .collection("tasks")
    .doc(id)
    .update({ completed: !status });
}

/* DELETE TASK */
function deleteTask(id) {
  db.collection("users")
    .doc(currentUser.uid)
    .collection("tasks")
    .doc(id)
    .delete();
}

/* SEARCH + FILTER */
searchInput.addEventListener("input", renderTasks);
statusFilter.addEventListener("change", renderTasks);

/* LOGOUT */
logoutBtn.addEventListener("click", () => {
  auth.signOut().then(() => window.location.href = "index.html");
});
