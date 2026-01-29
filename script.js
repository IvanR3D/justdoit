// App state
let tasks = [];
let categories = {
  work: { name: "Work", color: "#2563EB" },
  personal: { name: "Personal", color: "#7C3AED" },
  shopping: { name: "Shopping", color: "#16A34A" },
  health: { name: "Health", color: "#DC2626" },
  other: { name: "Other", color: "#6B7280" },
};
let selectedCategory = "work";
let currentTaskId = null;
let selectedNewCategory = null;

// DOM elements
const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskError = document.getElementById("taskError");
const tasksContainer = document.getElementById("tasksContainer");
const categoriesContainer = document.getElementById("categoriesContainer");
const addCategoryBtn = document.getElementById("addCategoryBtn");
const aboutBtn = document.getElementById("aboutBtn");
const aboutModal = document.getElementById("aboutModal");
const closeAboutModal = document.getElementById("closeAboutModal");
const aboutGotItBtn = document.getElementById("aboutGotItBtn");
const categoryModal = document.getElementById("categoryModal");
const closeCategoryModal = document.getElementById("closeCategoryModal");
const cancelCategoryBtn = document.getElementById("cancelCategoryBtn");
const createCategoryBtn = document.getElementById("createCategoryBtn");
const categoryNameInput = document.getElementById("categoryNameInput");
const categoryError = document.getElementById("categoryError");
const categoryColorInput = document.getElementById("categoryColorInput");
const colorValue = document.getElementById("colorValue");
const motivationalMessage = document.getElementById("motivationalMessage");
const clearCompletedBtn = document.getElementById("clearCompletedBtn");
const changeCategoryModal = document.getElementById("changeCategoryModal");
const closeChangeCategoryModal = document.getElementById(
  "closeChangeCategoryModal"
);
const cancelChangeCategoryBtn = document.getElementById(
  "cancelChangeCategoryBtn"
);
const confirmChangeCategoryBtn = document.getElementById(
  "confirmChangeCategoryBtn"
);
const categorySelector = document.getElementById("categorySelector");

// Passive-aggressive messages
const passiveAggressiveMessages = {
  default: [
    "Stop procrastinating and do something already!",
    "Your future self is judging you right now.",
    "These tasks won't complete themselves, genius.",
    "Less planning, more doing. Move it!",
    "What are you waiting for? A personal invitation?",
    "Time to adulting. I know, it sucks.",
    "Your to-do list called. It's disappointed.",
    "Stop reading this and do that task!",
    "I don't care about your excuses, just do it!",
    "Motivation is overrated. Just start already.",
    "You're not getting any younger. Get moving!",
  ],
  tooManyTasks: [
    "You have more tasks than days in a month, move your butt!",
    "Seriously? This many tasks? Start deleting or completing!",
    "Your list is longer than a CVS receipt. Do something!",
    "At this rate, you'll finish these tasks in 2050.",
    "Quality over quantity! Delete half and do the rest!",
  ],
  manyWorkTasks: [
    "Complete a few work tasks or I'll fire you!",
    "Your boss is not paying you to make lists!",
    "Work tasks piling up? Your career called, it's worried.",
    "Stop adding work tasks and start finishing them!",
    "LinkedIn is full of people who actually do their work.",
  ],
  manyPersonalTasks: [
    "Your personal life needs attention. Like, now.",
    "When was the last time you did something for yourself?",
    "Personal tasks don't complete themselves. Shocking, I know.",
    "Self-care includes actually doing your personal tasks!",
  ],
  allCompleted: [
    "Wow, you actually did it. I'm genuinely surprised.",
    "All done? Don't get cocky, tomorrow is another day.",
    "Look at you being productive! Don't let it go to your head.",
    "Finally! Now go enjoy your life before adding more tasks.",
    "You finished everything? Are you feeling okay?",
  ],
  fewTasksLeft: [
    "Just a few left. Don't screw it up now!",
    "You're almost there. This is not the time to slack off!",
    "Finish strong or don't finish at all!",
    "So close! Don't be a quitter now!",
  ],
};

// Initialize app
function init() {
  loadData();
  renderCategories();
  renderTasks();
  updateClearButton();
  updateMotivationalMessage();

  // Event listeners
  addTaskBtn.addEventListener("click", addTask);
  taskInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") addTask();
  });

  addCategoryBtn.addEventListener("click", () => {
    categoryModal.classList.add("active");
    categoryNameInput.focus();
  });

  aboutBtn.addEventListener("click", () => {
    aboutModal.classList.add("active");
  });

  closeAboutModal.addEventListener("click", () => {
    aboutModal.classList.remove("active");
  });

  aboutGotItBtn.addEventListener("click", () => {
    aboutModal.classList.remove("active");
  });

  closeCategoryModal.addEventListener("click", () => {
    categoryModal.classList.remove("active");
    hideCategoryError();
  });

  cancelCategoryBtn.addEventListener("click", () => {
    categoryModal.classList.remove("active");
    hideCategoryError();
  });

  createCategoryBtn.addEventListener("click", addCategory);

  categoryNameInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") addCategory();
  });

  categoryNameInput.addEventListener("input", () => {
    hideCategoryError();
  });

  taskInput.addEventListener("input", () => {
    hideTaskError();
  });

  categoryColorInput.addEventListener("input", (e) => {
    colorValue.textContent = e.target.value;
  });

  clearCompletedBtn.addEventListener("click", clearCompletedTasks);

  closeChangeCategoryModal.addEventListener("click", () => {
    changeCategoryModal.classList.remove("active");
  });

  cancelChangeCategoryBtn.addEventListener("click", () => {
    changeCategoryModal.classList.remove("active");
  });

  confirmChangeCategoryBtn.addEventListener("click", changeTaskCategory);

  // Close modals when clicking outside
  window.addEventListener("click", (e) => {
    if (e.target === aboutModal) {
      aboutModal.classList.remove("active");
    }
    if (e.target === categoryModal) {
      categoryModal.classList.remove("active");
      hideCategoryError();
    }
    if (e.target === changeCategoryModal) {
      changeCategoryModal.classList.remove("active");
    }
  });
}

// Show/hide error messages
function showTaskError() {
  taskError.classList.add("show");
  setTimeout(hideTaskError, 3000);
}

function hideTaskError() {
  taskError.classList.remove("show");
}

function showCategoryError() {
  categoryError.classList.add("show");
  setTimeout(hideCategoryError, 3000);
}

function hideCategoryError() {
  categoryError.classList.remove("show");
}

// Load data from localStorage
function loadData() {
  try {
    const savedTasks = localStorage.getItem("tasks");
    const savedCategories = localStorage.getItem("categories");

    if (savedTasks) tasks = JSON.parse(savedTasks);
    if (savedCategories) categories = JSON.parse(savedCategories);

    // Make sure we have at least one category
    if (Object.keys(categories).length === 0) {
      categories = {
        work: { name: "Work", color: "#2563EB" },
      };
    }

    // Make sure selectedCategory exists
    if (!categories[selectedCategory]) {
      selectedCategory = Object.keys(categories)[0];
    }
  } catch (error) {
    console.log("No existing data found, starting fresh");
  }
}

// Save data to localStorage
function saveData() {
  try {
    localStorage.setItem("tasks", JSON.stringify(tasks));
    localStorage.setItem("categories", JSON.stringify(categories));
  } catch (error) {
    console.error("Error saving data:", error);
  }
}

// Render categories
function renderCategories() {
  categoriesContainer.innerHTML = "";

  Object.entries(categories).forEach(([key, category]) => {
    const categoryBtn = document.createElement("button");
    categoryBtn.className = `category-btn ${
      key === selectedCategory ? "active" : ""
    }`;
    categoryBtn.style.backgroundColor =
      key === selectedCategory ? category.color : "";
    categoryBtn.innerHTML = `
                    ${category.name}
                    ${
                      Object.keys(categories).length > 1
                        ? `
                        <svg class="icon-sm delete-category" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                        </svg>
                    `
                        : ""
                    }
                `;

    categoryBtn.addEventListener("click", (e) => {
      if (e.target.closest(".delete-category")) {
        deleteCategory(key);
      } else {
        selectCategory(key);
      }
    });

    categoriesContainer.appendChild(categoryBtn);
  });
}

// Select a category
function selectCategory(categoryId) {
  selectedCategory = categoryId;
  renderCategories();
}

// Add a new category
function addCategory() {
  const name = categoryNameInput.value.trim();
  const color = categoryColorInput.value;

  if (!name) {
    showCategoryError();
    return;
  }

  const categoryId = name.toLowerCase().replace(/\s+/g, "-");
  categories[categoryId] = { name, color };
  selectedCategory = categoryId;

  categoryNameInput.value = "";
  categoryColorInput.value = "#000000";
  colorValue.textContent = "#000000";
  categoryModal.classList.remove("active");
  hideCategoryError();

  renderCategories();
  saveData();
  updateMotivationalMessage();
}

// Delete a category
function deleteCategory(categoryId) {
  if (Object.keys(categories).length <= 1) {
    alert("You need at least one category. Stop trying to break things!");
    return;
  }

  delete categories[categoryId];

  // Update tasks with deleted category
  const firstCategory = Object.keys(categories)[0];
  tasks.forEach((task) => {
    if (task.category === categoryId) {
      task.category = firstCategory;
    }
  });

  if (selectedCategory === categoryId) {
    selectedCategory = firstCategory;
  }

  renderCategories();
  renderTasks();
  saveData();
  updateMotivationalMessage();
}

// Render tasks
function renderTasks() {
  if (tasks.length === 0) {
    tasksContainer.innerHTML =
      '<div class="empty-state">No tasks yet. Add one to get started!</div>';
    return;
  }

  tasksContainer.innerHTML = "";

  tasks.forEach((task) => {
    const taskItem = document.createElement("div");
    taskItem.className = "task-item";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-checkbox";
    checkbox.checked = task.completed;
    checkbox.addEventListener("change", (e) => {
      e.stopPropagation();
      toggleTask(task.id);
    });

    const taskText = document.createElement("div");
    taskText.className = `task-text ${task.completed ? "completed" : ""}`;
    taskText.textContent = task.text;
    taskText.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleTask(task.id);
    });

    const taskCategory = document.createElement("span");
    taskCategory.className = "task-category";
    taskCategory.style.backgroundColor =
      categories[task.category]?.color || "#999";
    taskCategory.textContent = categories[task.category]?.name || "Unknown";
    taskCategory.addEventListener("click", (e) => {
      e.stopPropagation();
      openChangeCategoryModal(task.id);
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-task";
    deleteBtn.innerHTML = `
                    <svg class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                    </svg>
                `;
    deleteBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      deleteTask(task.id);
    });

    taskItem.appendChild(checkbox);
    taskItem.appendChild(taskText);
    taskItem.appendChild(taskCategory);
    taskItem.appendChild(deleteBtn);

    tasksContainer.appendChild(taskItem);
  });
}

// Add a new task
function addTask() {
  const text = taskInput.value.trim();

  if (!text) {
    showTaskError();
    return;
  }

  tasks.push({
    id: Date.now(),
    text,
    category: selectedCategory,
    completed: false,
  });

  taskInput.value = "";
  hideTaskError();
  renderTasks();
  updateClearButton();
  saveData();
  updateMotivationalMessage();
}

// Toggle task completion
function toggleTask(id) {
  const task = tasks.find((t) => t.id === id);
  if (task) {
    task.completed = !task.completed;
    renderTasks();
    updateClearButton();
    saveData();
    updateMotivationalMessage();
  }
}

// Delete a task
function deleteTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  renderTasks();
  updateClearButton();
  saveData();
  updateMotivationalMessage();
}

// Clear completed tasks
function clearCompletedTasks() {
  const completedCount = tasks.filter((t) => t.completed).length;
  if (completedCount === 0) return;

  if (
    confirm(
      `Are you sure you want to delete ${completedCount} completed task${
        completedCount > 1 ? "s" : ""
      }?`
    )
  ) {
    tasks = tasks.filter((task) => !task.completed);
    renderTasks();
    updateClearButton();
    saveData();
    updateMotivationalMessage();
  }
}

// Update clear button state
function updateClearButton() {
  const hasCompleted = tasks.some((task) => task.completed);
  clearCompletedBtn.disabled = !hasCompleted;
}

// Open change category modal
function openChangeCategoryModal(taskId) {
  currentTaskId = taskId;
  selectedNewCategory = null;

  const task = tasks.find((t) => t.id === taskId);
  if (!task) return;

  categorySelector.innerHTML = "";

  Object.entries(categories).forEach(([key, category]) => {
    const option = document.createElement("div");
    option.className = "category-option";
    if (key === task.category) {
      option.classList.add("selected");
      selectedNewCategory = key;
    }
    option.style.backgroundColor = category.color;
    option.style.color = "white";
    option.textContent = category.name;

    option.addEventListener("click", () => {
      document.querySelectorAll(".category-option").forEach((opt) => {
        opt.classList.remove("selected");
      });
      option.classList.add("selected");
      selectedNewCategory = key;
    });

    categorySelector.appendChild(option);
  });

  changeCategoryModal.classList.add("active");
}

// Change task category
function changeTaskCategory() {
  if (!currentTaskId || !selectedNewCategory) return;

  const task = tasks.find((t) => t.id === currentTaskId);
  if (task) {
    task.category = selectedNewCategory;
    renderTasks();
    saveData();
  }

  changeCategoryModal.classList.remove("active");
}

// Update motivational message
function updateMotivationalMessage() {
  const incompleteTasks = tasks.filter((t) => !t.completed);
  const workTasks = tasks.filter((t) => t.category === "work" && !t.completed);
  const personalTasks = tasks.filter(
    (t) => t.category === "personal" && !t.completed
  );

  let messageArray = passiveAggressiveMessages.default;

  if (tasks.length > 0 && incompleteTasks.length === 0) {
    messageArray = passiveAggressiveMessages.allCompleted;
  } else if (incompleteTasks.length > 0 && incompleteTasks.length <= 3) {
    messageArray = passiveAggressiveMessages.fewTasksLeft;
  } else if (tasks.length > 30) {
    messageArray = passiveAggressiveMessages.tooManyTasks;
  } else if (workTasks.length >= 10) {
    messageArray = passiveAggressiveMessages.manyWorkTasks;
  } else if (personalTasks.length >= 8) {
    messageArray = passiveAggressiveMessages.manyPersonalTasks;
  }

  const randomMessage =
    messageArray[Math.floor(Math.random() * messageArray.length)];
  motivationalMessage.textContent = randomMessage;

  // Re-trigger the fade-in animation
  motivationalMessage.style.animation = "none";
  setTimeout(() => {
    motivationalMessage.style.animation = "fadeIn 1s ease-in-out forwards";
  }, 10);
}

// Initialize the app
init();