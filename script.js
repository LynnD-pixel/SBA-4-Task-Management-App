// Task list
let tasks =[];

const tasks_storage_key ="taskManager.tasks";
//saves current tasks array to LocalStorage 
function saveTasks() {
    localStorage.setItem(tasks_storage_key, JSON.stringify(tasks));
}
//loads task from LocalStorage when page loads
function loadTasks() {
    const stored = localStorage.getItem(tasks_storage_key);
    if (stored) {
        tasks = JSON.parse(stored);
    } else {
        tasks = [];
    }
} 

// DOM
const taskNameInput = document.getElementById("taskName");
const taskCategoryInput = document.getElementById("taskCategory");
const taskDeadlineInput = document.getElementById("taskDeadline");
const taskStatusInput = document.getElementById("taskStatus");
const addTaskButton = document.getElementById("addTaskButton");
//Filters and task list container
const taskList = document.getElementById("taskList");
const statusFilter = document.getElementById("statusFilter");
const categoryFilter = document.getElementById("categoryFilter");

// Add Task
function addTask() {
    const name = taskNameInput.value.trim();
    const deadline = taskDeadlineInput.value;
    const status = taskStatusInput.value;
    const category = taskCategoryInput.value.trim();
    //category formatting
    const normalcategory = category.charAt(0).toUpperCase() + category.slice(1).toLowerCase();

    if (name === "" || category === "" || deadline === "") {
        alert("Please fill out all fields.")
        return;
    }
    //create a task object
    const task = {
        id: Date.now(),
        name: name,
        category: normalcategory,
        deadline: deadline,
        status: status
    };

    
    tasks.push(task);
    saveTasks();
    renderTasks();

    // Reset
    taskNameInput.value = "";
    taskCategoryInput.value ="";
    taskDeadlineInput.value ="";
    taskStatusInput.value ="In Progress";
}
//Marks task as "Overdue" if deadline has passed
function updateOverdueTasks() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let changed = false;

    tasks.forEach(function (task) {
        const deadlineDate = new Date(task.deadline);
        deadlineDate.setHours(0, 0, 0, 0);

        const isPastDeadline = deadlineDate < today;
        const isCompleted = task.status === "Completed";

        if (isPastDeadline && !isCompleted && task.status !== "Overdue") {
            task.status = "Overdue";
            changed = true;
        }
    });
    if (changed) { //save only if task status changed
        saveTasks();
    }
}
//Return tasks that match selected status and category filters
function getFilteredTask() {
    const selectedStatus = statusFilter.value;
    const selectedCategory = categoryFilter.value;

    return tasks.filter(function (task) {
        const matchesStatus =
        selectedStatus === "All" || task.status === selectedStatus;

        const matchesCategory =
        selectedCategory === "All" || task.category === selectedCategory;
        return matchesStatus && matchesCategory;
    });
}

// Render Tasks
function renderTasks() {
    updateOverdueTasks();
    taskList.innerHTML = "";

    const FilteredTasks = getFilteredTask();
    if (FilteredTasks.length === 0) {
        taskList.innerHTML = "<li>No tasks match your filters.</li>";
        return;
    }
    //create list items for each task
    FilteredTasks.forEach(function (task) {
        const li = document.createElement("li");
        li.className = "task-item";
        li.innerHTML =
        `<div>
            <strong>${task.name}</strong><br>
            Category: ${task.category}<br>
            Deadline: ${task.deadline}<br>
        </div>

        <label>
            Status:
            <select data-id="${task.id}" class="statusSelect">
            <option value="In Progress" ${task.status === "In Progress" ? "selected" : ""}>In Progress</option>
            <option value="Completed" ${task.status === "Completed" ? "selected" : ""}>Completed</option>
            <option value="Overdue" ${task.status === "Overdue" ? "selected" : ""} disabled>Overdue</option>
            </select>
        </label>`;

    taskList.appendChild(li);
 });
 attachStatusListeners(); //attach change listeners to status dropdowns
}

//Attach change listeners to all status dropdowns
function attachStatusListeners() {
    const selects = document.querySelectorAll(".statusSelect");

    selects.forEach(function (select) {
        select.addEventListener("change", function (event) {
            const taskId = Number(event.target.dataset.id);
            const newStatus = event.target.value;

            updateTaskStatus(taskId, newStatus);
            });
        });
    }

//Update task status by ID
function updateTaskStatus(taskId, newStatus) {
    const task = tasks.find(function (t) {
        return t.id === taskId;
    });

    if (!task) return;
    //prevents changing overdue tasks unless marking it to completed
    if (task.status === "Overdue" && newStatus !== "Completed") {
        renderTasks();
        return;
    }

    task.status = newStatus;
    saveTasks();
    renderTasks();
}
//Event listeners
addTaskButton.addEventListener("click", addTask);
statusFilter.addEventListener("change", renderTasks);
categoryFilter.addEventListener("change", renderTasks);

//Restore tasks from localStorage
loadTasks();
renderTasks();