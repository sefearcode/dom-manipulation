// ================================
// Selección de elementos
// ================================
const taskInput = document.getElementById("taskInput");
const categoryInput = document.getElementById("categoryInput");
const addTaskBtn = document.getElementById("addTask");
const searchInput = document.getElementById("searchInput");
const toggleThemeBtn = document.getElementById("toggleTheme");

const exportJSONBtn = document.getElementById("exportJSON");
const exportCSVBtn = document.getElementById("exportCSV");

const taskList = document.getElementById("taskList");

// ================================
// Persistencia
// ================================
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// ================================
// Renderizado
// ================================
function renderTasks() {
    taskList.innerHTML = "";

    tasks.forEach(task => {
        const li = document.createElement("li");
        li.className = "task-item";
        li.draggable = true;
        li.dataset.id = task.id;

        li.innerHTML = `
            <div class="task-info">
                <strong>${task.text}</strong>
                <span class="category-tag">${task.category}</span>
            </div>

            <div class="task-actions">
                <button data-action="edit" data-id="${task.id}">Editar</button>
                <button data-action="delete" data-id="${task.id}">Eliminar</button>
            </div>
        `;

        taskList.appendChild(li);
    });
}

renderTasks();

// ================================
// Agregar tarea
// ================================
addTaskBtn.addEventListener("click", () => {
    const text = taskInput.value.trim();
    const category = categoryInput.value;

    if (!text) return;

    tasks.push({
        id: Date.now(),
        text,
        category
    });

    saveTasks();
    renderTasks();

    taskInput.value = "";
});

// ================================
// Delegación de eventos (editar/eliminar)
// ================================
taskList.addEventListener("click", (e) => {
    const action = e.target.dataset.action;
    const id = Number(e.target.dataset.id);

    if (!action) return;

    if (action === "delete") {
        tasks = tasks.filter(t => t.id !== id);
    }

    if (action === "edit") {
        const newText = prompt("Editar tarea:");
        if (newText) {
            const task = tasks.find(t => t.id === id);
            task.text = newText;
        }
    }

    saveTasks();
    renderTasks();
});

// ================================
// Búsqueda en tiempo real
// ================================
searchInput.addEventListener("input", () => {
    const search = searchInput.value.toLowerCase();

    document.querySelectorAll(".task-item").forEach(item => {
        const text = item.querySelector("strong").textContent.toLowerCase();
        item.style.display = text.includes(search) ? "flex" : "none";
    });
});

// ================================
// Drag & Drop
// ================================
let dragging = null;

taskList.addEventListener("dragstart", e => {
    if (!e.target.classList.contains("task-item")) return;
    dragging = e.target;
    dragging.classList.add("dragging");
});

taskList.addEventListener("dragend", () => {
    if (dragging) dragging.classList.remove("dragging");
    dragging = null;
});

taskList.addEventListener("dragover", e => {
    e.preventDefault();
    const after = [...taskList.querySelectorAll(".task-item")]
        .filter(el => el !== dragging);
    const closest = after.find(el => e.clientY < el.offsetTop + el.offsetHeight / 2);
    closest ? taskList.insertBefore(dragging, closest) : taskList.appendChild(dragging);
});

// ================================
// Modo oscuro / claro
// ================================
toggleThemeBtn.addEventListener("click", () => {
    const current = document.body.dataset.theme === "dark" ? "light" : "dark";
    document.body.dataset.theme = current;
    localStorage.setItem("theme", current);
});

// Restaurar tema guardado
document.body.dataset.theme = localStorage.getItem("theme") || "light";

// ================================
// Exportar JSON
// ================================
exportJSONBtn.addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(tasks, null, 2)], {
        type: "application/json"
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");

    a.href = url;
    a.download = "tareas.json";
    a.click();
});

// ================================
// Exportar CSV
// ================================
exportCSVBtn.addEventListener("click", () => {
    let csv = "Tarea,Categoría\n";
    tasks.forEach(t => {
        csv += `"${t.text}","${t.category}"\n`;
    });

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");

    a.href = url;
    a.download = "tareas.csv";
    a.click();
});
