// ==========================================
// 1. GET HTML ELEMENTS
// ==========================================

const taskForm = document.getElementById("taskForm");
const taskTitle = document.getElementById("taskTitle");
const taskDescription = document.getElementById("taskDescription");
const taskDate = document.getElementById("taskDate");
const taskPriority = document.getElementById("taskPriority");

const taskList = document.getElementById("taskList");
const formSection = document.getElementById("taskFormSection");

const searchInput = document.getElementById("searchTask");
const filterTask = document.getElementById("filterTask");
const priorityFilter = document.getElementById("priorityFilter");

const openForm = document.getElementById("openForm");
const cancelForm = document.getElementById("cancelForm");
const themeToggle = document.getElementById("themeToggle");


// ==========================================
// 2. INITIALIZE TASKS
// ==========================================

let tasks = JSON.parse(localStorage.getItem("studentTasks")) || [];

let editingId = null;


// ==========================================
// 3. SAVE TASKS IN LOCAL STORAGE
// ==========================================

function saveTasks() {

    localStorage.setItem("studentTasks", JSON.stringify(tasks));

}


// ==========================================
// 4. OPEN FORM
// ==========================================

openForm.addEventListener("click", function () {

    formSection.classList.add("show");

});


// ==========================================
// 5. CANCEL FORM
// ==========================================

cancelForm.addEventListener("click", function () {

    taskForm.reset();

    editingId = null;

    document.getElementById("formHeading").textContent = "Add New Task";

    formSection.classList.remove("show");

});


// ==========================================
// 6. ADD OR UPDATE TASK
// ==========================================

taskForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const title = taskTitle.value.trim();
    const description = taskDescription.value.trim();
    const date = taskDate.value;
    const priority = taskPriority.value;

    if (!title || !date) {

        alert("Please enter task name and due date.");
        return;

    }

    if (editingId !== null) {

        const task = tasks.find(t => t.id === editingId);

        if (task) {

            task.title = title;
            task.description = description;
            task.date = date;
            task.priority = priority;

        }

        editingId = null;

    } else {

        const newTask = {

            id: Date.now(),
            title: title,
            description: description,
            date: date,
            priority: priority,
            completed: false

        };

        tasks.push(newTask);

    }

    taskForm.reset();

    formSection.classList.remove("show");

    document.getElementById("formHeading").textContent = "Add New Task";

    renderTasks();

});


// ==========================================
// 7. SAFE HTML TEXT
// ==========================================

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, function (char) {

        const entities = {

            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"

        };

        return entities[char];

    });

}


// ==========================================
// 8. DISPLAY TASKS
// ==========================================

function renderTasks() {

    taskList.innerHTML = "";

    // Get search and filter values

    const searchText = searchInput.value.toLowerCase();

    const filterValue = filterTask.value;

    const priorityValue = priorityFilter.value;


    // Filter tasks

    const filteredTasks = tasks.filter(task => {

        const matchesSearch = task.title.toLowerCase().includes(searchText);

        const matchesStatus =
            filterValue === "all" ||
            (filterValue === "completed" && task.completed) ||
            (filterValue === "pending" && !task.completed);

        const matchesPriority =
            priorityValue === "all" ||
            task.priority === priorityValue;

        return matchesSearch && matchesStatus && matchesPriority;

    });


    // Show message if no tasks found

    if (filteredTasks.length === 0) {

        taskList.innerHTML = "<p>No matching tasks found.</p>";

    }


    // Display filtered tasks

    filteredTasks.forEach(function (task) {

        const taskCard = document.createElement("div");

        taskCard.className = "task-card";

        if (task.completed) {

            taskCard.classList.add("completed");

        }

        taskCard.innerHTML = `

            <div class="task-header">

                <h3>${escapeHTML(task.title)}</h3>

                <span class="priority ${escapeHTML(task.priority)}">

                    ${escapeHTML(task.priority)}

                </span>

            </div>

            <p>${escapeHTML(task.description)}</p>

            <p>Due Date: ${escapeHTML(task.date)}</p>

            <p>Status: ${task.completed ? "Completed" : "Pending"}</p>

            <div class="task-actions">

                <button onclick="toggleTask(${task.id})">

                    ${task.completed ? "Undo" : "Complete"}

                </button>

                <button onclick="editTask(${task.id})">

                    Edit

                </button>

                <button onclick="deleteTask(${task.id})">

                    Delete

                </button>

            </div>

        `;

        taskList.appendChild(taskCard);

    });


    // Update counters and save tasks

    updateCounter();

    saveTasks();

}


// ==========================================
// 9. COMPLETE OR UNCOMPLETE TASK
// ==========================================

function toggleTask(id) {

    const task = tasks.find(t => t.id === id);

    if (task) {

        task.completed = !task.completed;

        renderTasks();

    }

}


// ==========================================
// 10. DELETE TASK
// ==========================================

function deleteTask(id) {

    const confirmDelete = confirm("Are you sure you want to delete this task?");

    if (!confirmDelete) return;

    tasks = tasks.filter(t => t.id !== id);

    renderTasks();

}


// ==========================================
// 11. EDIT TASK
// ==========================================

function editTask(id) {

    const task = tasks.find(t => t.id === id);

    if (!task) return;

    taskTitle.value = task.title;

    taskDescription.value = task.description;

    taskDate.value = task.date;

    taskPriority.value = task.priority;

    editingId = id;

    document.getElementById("formHeading").textContent = "Edit Task";

    formSection.classList.add("show");

    formSection.scrollIntoView({ behavior: "smooth" });

}


// ==========================================
// 12. TASK COUNTER
// ==========================================

function updateCounter() {

    const total = tasks.length;

    const completed = tasks.filter(t => t.completed).length;

    const pending = total - completed;

    document.getElementById("totalTasks").textContent = total;

    document.getElementById("completedTasks").textContent = completed;

    document.getElementById("pendingTasks").textContent = pending;

}


// ==========================================
// 13. SEARCH TASK
// ==========================================

searchInput.addEventListener("input", renderTasks);


// ==========================================
// 14. FILTER TASK
// ==========================================

filterTask.addEventListener("change", renderTasks);

priorityFilter.addEventListener("change", renderTasks);


// ==========================================
// 15. DARK MODE
// ==========================================

themeToggle.addEventListener("click", function () {

    document.body.classList.toggle("dark");

    const isDark = document.body.classList.contains("dark");

    this.textContent = isDark ? "☀️ Light Mode" : "🌙 Dark Mode";

    localStorage.setItem("darkMode", isDark);

});


// ==========================================
// 16. REMEMBER THEME
// ==========================================

if (localStorage.getItem("darkMode") === "true") {

    document.body.classList.add("dark");

    themeToggle.textContent = "☀️ Light Mode";

}


// ==========================================
// 17. INITIAL DISPLAY
// ==========================================

renderTasks();