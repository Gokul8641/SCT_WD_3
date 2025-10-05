// ====== DOM Elements ======
const taskInput = document.getElementById("task-input");
const addTaskBtn = document.getElementById("add-task-btn");
const taskList = document.getElementById("task-list");
const listInput = document.getElementById("list-name");
const addListBtn = document.getElementById("add-list-btn");
const listDropdown = document.getElementById("list-dropdown");
const dateInput = document.getElementById("task-date");
const searchInput = document.getElementById("search-input");
const filterDropdown = document.getElementById("filter-dropdown");
const sortDropdown = document.getElementById("sort-dropdown");
const clearCompletedBtn = document.getElementById("clear-completed-btn");

// ====== Data Storage ======
let lists = JSON.parse(localStorage.getItem("lists")) || {};
let currentList = Object.keys(lists)[0] || "Default";
let searchText = "";
let filterType = "all";
let sortType = "none";

// ====== Initialize ======
function init() {
  if (!lists[currentList]) lists[currentList] = [];
  updateListDropdown();
  renderTasks();
}
init();

// ====== Add List ======
addListBtn.addEventListener("click", () => {
  const listName = listInput.value.trim();
  if (!listName) return alert("Enter a list name!");
  if (!lists[listName]) {
    lists[listName] = [];
    saveData();
    updateListDropdown();
    listInput.value = "";
  } else {
    alert("List already exists!");
  }
});

// ====== Add Task ======
addTaskBtn.addEventListener("click", () => {
  const taskText = taskInput.value.trim();
  const taskDate = dateInput.value;
  if (!taskText) return alert("Please enter a task!");

  const newTask = {
    text: taskText,
    completed: false,
    date: taskDate || null,
  };

  lists[currentList].push(newTask);
  saveData();
  renderTasks();

  taskInput.value = "";
  dateInput.value = "";
});

// ====== Render Tasks ======
function renderTasks() {
  taskList.innerHTML = "";
  let tasks = lists[currentList] || [];

  // 🔍 Filter by search text
  tasks = tasks.filter(task => task.text.toLowerCase().includes(searchText.toLowerCase()));

  // ✅ Filter by status
  if (filterType === "completed") tasks = tasks.filter(t => t.completed);
  if (filterType === "pending") tasks = tasks.filter(t => !t.completed);

  // 🔄 Sort by due date
  if (sortType !== "none") {
    tasks = tasks.filter(t => t.date); // only tasks with date
    tasks.sort((a, b) => {
      const dateA = new Date(a.date);
      const dateB = new Date(b.date);
      return sortType === "asc" ? dateA - dateB : dateB - dateA;
    });
  }

  if (tasks.length === 0) {
    taskList.innerHTML = "<p style='text-align:center;color:gray;'>No tasks found.</p>";
    return;
  }

  const now = new Date();

  tasks.forEach((task, index) => {
    const li = document.createElement("li");
    li.className = "task-item";
    if (task.completed) li.classList.add("completed");

    // ⏰ Date highlighting logic
    if (task.date && !task.completed) {
      const taskTime = new Date(task.date);
      const diff = (taskTime - now) / (1000 * 60 * 60); // hours difference

      if (diff < 0) li.classList.add("overdue"); // past date
      else if (diff < 24) li.classList.add("soon"); // within next 24 hours
      else li.classList.add("future");
    }

    li.innerHTML = `
      <span>
        ${task.text} 
        ${task.date ? `<small>📅 ${new Date(task.date).toLocaleString()}</small>` : ""}
      </span>
      <div class="task-actions">
        <button onclick="toggleComplete(${index})">✔</button>
        <button onclick="editTask(${index})">✏</button>
        <button onclick="deleteTask(${index})">🗑</button>
      </div>
    `;
    taskList.appendChild(li);
  });
}

// ====== Dropdown Updates ======
function updateListDropdown() {
  listDropdown.innerHTML = "";
  for (let list in lists) {
    const option = document.createElement("option");
    option.value = list;
    option.textContent = list;
    listDropdown.appendChild(option);
  }
  listDropdown.value = currentList;
}

listDropdown.addEventListener("change", () => {
  currentList = listDropdown.value;
  renderTasks();
});

// ====== Search & Filter & Sort ======
searchInput.addEventListener("input", (e) => {
  searchText = e.target.value;
  renderTasks();
});

filterDropdown.addEventListener("change", (e) => {
  filterType = e.target.value;
  renderTasks();
});

sortDropdown.addEventListener("change", (e) => {
  sortType = e.target.value;
  renderTasks();
});

// ====== Clear Completed ======
clearCompletedBtn.addEventListener("click", () => {
  if (confirm("Are you sure you want to clear all completed tasks?")) {
    lists[currentList] = lists[currentList].filter(task => !task.completed);
    saveData();
    renderTasks();
  }
});

// ====== Task Actions ======
function toggleComplete(index) {
  lists[currentList][index].completed = !lists[currentList][index].completed;
  saveData();
  renderTasks();
}

function editTask(index) {
  const newText = prompt("Edit task:", lists[currentList][index].text);
  if (newText !== null) {
    lists[currentList][index].text = newText.trim();
    saveData();
    renderTasks();
  }
}

function deleteTask(index) {
  if (confirm("Are you sure you want to delete this task?")) {
    lists[currentList].splice(index, 1);
    saveData();
    renderTasks();
  }
}

// ====== Save Data ======
function saveData() {
  localStorage.setItem("lists", JSON.stringify(lists));
}
