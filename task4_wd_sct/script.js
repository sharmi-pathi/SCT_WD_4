// ======================================================
//                    TASKFLOW APP
// ======================================================

// =======================
// DOM ELEMENTS
// =======================

const taskInput = document.getElementById("taskInput");
const taskDate = document.getElementById("taskDate");
const taskTime = document.getElementById("taskTime");
const taskPriority = document.getElementById("taskPriority");
const addTaskBtn = document.getElementById("addTaskBtn");

const searchInput = document.getElementById("searchInput");

const taskList = document.getElementById("taskList");
const emptyState = document.querySelector(".empty-state");

const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");
const pendingTasks = document.getElementById("pendingTasks");

const progressBar = document.querySelector(".progress");
const progressPercent = document.getElementById("progressPercent");

const filterButtons = document.querySelectorAll(".filter-btn");

const greeting = document.getElementById("greeting");
const themeToggle = document.getElementById("themeToggle");
const toastContainer = document.getElementById("toastContainer");


// =======================
// APP STATE
// =======================

let tasks = [];
let currentFilter = "all";
let searchQuery = "";


// =======================
// GREETING
// =======================

function updateGreeting() {

    const hour = new Date().getHours();

    if (hour < 12) {

        greeting.textContent = "Good Morning 👋";

    } else if (hour < 18) {

        greeting.textContent = "Good Afternoon ☀️";

    } else {

        greeting.textContent = "Good Evening 🌙";

    }

}


// =======================
// THEME
// =======================

function loadTheme() {

    const savedTheme = localStorage.getItem("theme");

    if (savedTheme === "light") {

        document.body.classList.add("light");

        themeToggle.innerHTML =
            '<i class="fa-solid fa-sun"></i>';

    } else {

        document.body.classList.remove("light");

        themeToggle.innerHTML =
            '<i class="fa-solid fa-moon"></i>';

    }

}

function toggleTheme() {

    document.body.classList.toggle("light");

    if (document.body.classList.contains("light")) {

        localStorage.setItem("theme", "light");

        themeToggle.innerHTML =
            '<i class="fa-solid fa-sun"></i>';

        showToast("Light Mode Enabled", "info");

    } else {

        localStorage.setItem("theme", "dark");

        themeToggle.innerHTML =
            '<i class="fa-solid fa-moon"></i>';

        showToast("Dark Mode Enabled", "info");

    }

}


// =======================
// TOAST NOTIFICATION
// =======================

function showToast(message, type = "success") {

    const toast = document.createElement("div");

    toast.className = `toast ${type}`;

    let icon = "fa-circle-check";

    if (type === "error") {

        icon = "fa-circle-xmark";

    }

    if (type === "info") {

        icon = "fa-circle-info";

    }

    toast.innerHTML = `
        <i class="fa-solid ${icon}"></i>
        <span>${message}</span>
    `;

    toastContainer.appendChild(toast);

    setTimeout(() => {

        toast.style.animation = "fadeOut .4s forwards";

        setTimeout(() => {

            toast.remove();

        }, 400);

    }, 3000);

}


// =======================
// UTILITY FUNCTIONS
// =======================

function generateId() {

    return Date.now();

}

function formatDate(date) {

    if (!date) return "No Date";

    return new Date(date).toLocaleDateString("en-GB", {

        day: "numeric",
        month: "short",
        year: "numeric"

    });

}

function formatTime(time) {

    if (!time) return "--";

    const [hour, minute] = time.split(":");

    const d = new Date();

    d.setHours(hour, minute);

    return d.toLocaleTimeString([], {

        hour: "numeric",
        minute: "2-digit"

    });

}


// =======================
// LOCAL STORAGE
// =======================

function saveTasks() {

    localStorage.setItem(
        "tasks",
        JSON.stringify(tasks)
    );

}

function loadTasks() {

    const storedTasks =
        localStorage.getItem("tasks");

    if (storedTasks) {

        tasks = JSON.parse(storedTasks);

    }

}


// =======================
// DASHBOARD
// =======================

function updateDashboard() {

    const total = tasks.length;

    const completed =
        tasks.filter(task => task.completed).length;

    const pending = total - completed;

    totalTasks.textContent = total;
    completedTasks.textContent = completed;
    pendingTasks.textContent = pending;

    const progress =
        total === 0
        ? 0
        : Math.round((completed / total) * 100);

    progressPercent.textContent = progress + "%";
    progressBar.style.width = progress + "%";

}
// =======================
// RENDER TASKS
// =======================

function renderTasks() {

    taskList.innerHTML = "";
    sortTasks();

    let filteredTasks = [...tasks];

    // Search
    if (searchQuery !== "") {

        filteredTasks = filteredTasks.filter(task =>
            task.title.toLowerCase().includes(searchQuery.toLowerCase())
        );

    }

    // Filter
    if (currentFilter === "completed") {

        filteredTasks = filteredTasks.filter(task => task.completed);

    }

    if (currentFilter === "pending") {

        filteredTasks = filteredTasks.filter(task => !task.completed);

    }

    if (currentFilter === "important") {

    filteredTasks = filteredTasks.filter(task => task.priority === "High");

}

if (currentFilter === "today") {

    const today = new Date().toISOString().split("T")[0];

    filteredTasks = filteredTasks.filter(task => task.date === today);

}

    emptyState.style.display =
        filteredTasks.length === 0 ? "flex" : "none";

    filteredTasks.forEach(task => {

        const card = document.createElement("div");

        card.className =
            `task-card ${task.completed ? "completed" : ""}`;

        card.innerHTML = `

            <div class="task-info">

                <div class="task-header">

                    <input
                        type="checkbox"
                        class="complete-checkbox"
                        data-id="${task.id}"
                        ${task.completed ? "checked" : ""}
                    >

                    <h3>${task.title}</h3>

                </div>

                <div class="task-meta">

                    <span>📅 ${formatDate(task.date)}</span>

                    <span>🕒 ${formatTime(task.time)}</span>

                </div>

            </div>

            <div class="task-right">

                <span class="priority ${task.priority.toLowerCase()}">
                    ${task.priority}
                </span>

                <div class="task-actions">

                    <button
                        class="edit-btn"
                        data-id="${task.id}"
                    >
                        <i class="fa-solid fa-pen"></i>
                    </button>

                    <button
                        class="delete-btn"
                        data-id="${task.id}"
                    >
                        <i class="fa-solid fa-trash"></i>
                    </button>

                </div>

            </div>

        `;

        taskList.appendChild(card);

    });

    updateDashboard();

    saveTasks();

}


// =======================
// ADD TASK
// =======================

function addTask() {

    const title = taskInput.value.trim();

    if (title === "") {

        showToast("Please enter a task!", "error");

        return;

    }

    const task = {

        id: generateId(),

        title: title,

        date: taskDate.value,

        time: taskTime.value,

        priority: taskPriority.value,

        completed: false

    };

    tasks.unshift(task);

    taskInput.value = "";
    taskDate.value = "";
    taskTime.value = "";
    taskPriority.value = "Low";

    renderTasks();

    showToast("Task Added Successfully");

}


// =======================
// DELETE TASK
// =======================

function deleteTask(id) {

    tasks = tasks.filter(task => task.id !== id);

    renderTasks();

    showToast("Task Deleted", "error");

}


// =======================
// COMPLETE TASK
// =======================

function toggleComplete(id) {

    tasks = tasks.map(task => {

        if (task.id === id) {

            task.completed = !task.completed;

        }

        return task;

    });

    renderTasks();

}


// =======================
// EVENT LISTENERS
// =======================

// Add Button
addTaskBtn.addEventListener("click", addTask);

// Enter Key
taskInput.addEventListener("keypress", function(e){

    if(e.key === "Enter"){

        addTask();

    }

});

// Task Actions
taskList.addEventListener("click", function(e){

    // Delete

    if(e.target.closest(".delete-btn")){

        const id = Number(
            e.target.closest(".delete-btn").dataset.id
        );

        deleteTask(id);

    }

    // Complete

    if(e.target.classList.contains("complete-checkbox")){

        const id = Number(e.target.dataset.id);

        toggleComplete(id);

    }

});


// =======================
// START APP
// =======================

updateGreeting();

loadTheme();

loadTasks();

renderTasks();

themeToggle.addEventListener("click", toggleTheme);

// =======================
// EDIT TASK
// =======================

function editTask(id) {

    const task = tasks.find(task => task.id === id);

    if (!task) return;

    const newTitle = prompt("Edit Task", task.title);

    if (newTitle === null) return;

    if (newTitle.trim() === "") {

        showToast("Task cannot be empty!", "error");

        return;

    }

    task.title = newTitle.trim();

    renderTasks();

    showToast("Task Updated", "info");

}


// =======================
// LIVE SEARCH
// =======================

searchInput.addEventListener("input", function () {

    searchQuery = this.value.trim();

    renderTasks();

});


// =======================
// FILTER BUTTONS
// =======================

filterButtons.forEach(button => {

    button.addEventListener("click", function () {

        filterButtons.forEach(btn =>
            btn.classList.remove("active")
        );

        this.classList.add("active");

        currentFilter = this.dataset.filter;

        renderTasks();

    });

});


// =======================
// TASK EVENT HANDLING
// =======================

taskList.addEventListener("click", function (e) {

    // Delete

    const deleteBtn = e.target.closest(".delete-btn");

    if (deleteBtn) {

        const id = Number(deleteBtn.dataset.id);

        deleteTask(id);

        return;

    }

    // Edit

    const editBtn = e.target.closest(".edit-btn");

    if (editBtn) {

        const id = Number(editBtn.dataset.id);

        editTask(id);

        return;

    }

});


// Complete Checkbox

taskList.addEventListener("change", function (e) {

    if (e.target.classList.contains("complete-checkbox")) {

        const id = Number(e.target.dataset.id);

        toggleComplete(id);

    }

});


// =======================
// SORT TASKS
// =======================

function sortTasks() {

    tasks.sort((a, b) => {

        // Pending first

        if (a.completed !== b.completed) {

            return a.completed - b.completed;

        }

        // High Priority First

        const priorityOrder = {

            High: 1,

            Medium: 2,

            Low: 3

        };

        return priorityOrder[a.priority] - priorityOrder[b.priority];

    });

}

// =======================
// CELEBRATION
// =======================

function celebrateCompletion() {

    if (tasks.length === 0) return;

    const completed = tasks.filter(task => task.completed).length;

    if (completed === tasks.length) {

        showToast("🎉 Congratulations! All tasks completed!", "success");

    }

}


// =======================
// CHECK OVERDUE TASKS
// =======================

function checkOverdueTasks() {

    const today = new Date();

    tasks.forEach(task => {

        if (task.completed || !task.date) return;

        const dueDate = new Date(task.date);

        task.overdue = dueDate < today;

    });

}


// =======================
// IMPROVED RENDER
// =======================

// Replace this line inside renderTasks()

// <h3>${task.title}</h3>

// WITH

/*
<h3>
${task.title}
${task.overdue ? '<span style="color:#EF4444;"> (Overdue)</span>' : ''}
</h3>
*/


// =======================
// UPDATE TOGGLE COMPLETE
// =======================

// Replace toggleComplete() with this

function toggleComplete(id){

    tasks = tasks.map(task=>{

        if(task.id===id){

            task.completed=!task.completed;

        }

        return task;

    });

    celebrateCompletion();

    renderTasks();

}


// =======================
// WINDOW LOAD
// =======================

window.addEventListener("load",()=>{

    updateGreeting();

    loadTheme();

    loadTasks();

    checkOverdueTasks();

    renderTasks();

    // =======================
// SIDEBAR NAVIGATION
// =======================

const navLinks = document.querySelectorAll(".nav-link");

navLinks.forEach(link => {

    link.addEventListener("click", function(e){

        e.preventDefault();

        navLinks.forEach(item =>
            item.classList.remove("active")
        );

        this.classList.add("active");

        const page = this.dataset.page;

        switch(page){

            case "dashboard":

                currentFilter = "all";
                renderTasks();
                break;

            case "tasks":

                currentFilter = "all";
                renderTasks();
                break;

            case "important":

                currentFilter = "important";
                renderTasks();
                break;

            case "today":

                currentFilter = "today";
                renderTasks();
                break;

            case "settings":

                showToast("Settings coming soon!", "info");
                break;

        }

    });

});

});


// =======================
// REFRESH GREETING
// =======================

setInterval(updateGreeting,60000);


// =======================
// FINAL TOUCH
// =======================

showToast("Welcome to TaskFlow!","info");