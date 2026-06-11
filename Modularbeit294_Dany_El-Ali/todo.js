const form = document.querySelector(".erstellen form");
const todoList = document.getElementById("todoListe");

let selectedIds = [];
let editId = null;

// -------------------- LOAD --------------------
window.addEventListener("load", renderTodos);


// -------------------- SAVE / EDIT --------------------
form.addEventListener("submit", function(event) {
    event.preventDefault();

    let todos = JSON.parse(localStorage.getItem("todos")) || [];

    const id = editId ?? Date.now();

    const todo = {
        id,
        titel: titel.value,
        beschreibung: beschreibung.value,
        autor: autor.value,
        kathegorie: kathegorie.value,
        art: document.querySelector('input[name="art"]:checked')?.value || "",
        prioritaet: [...document.querySelectorAll('input[name="prioritaet"]:checked')].map(cb => cb.value),
        startdatum: startdatum.value,
        enddatum: enddatum.value,
        done: false
    };

    const index = todos.findIndex(t => t.id === id);

    if (index !== -1) {
        todo.done = todos[index].done;
        todos[index] = todo;
    } else {
        todos.push(todo);
    }

    localStorage.setItem("todos", JSON.stringify(todos));

    form.reset();
    editId = null;
    selectedIds = [];

    renderTodos();
});


// -------------------- RENDER --------------------
function renderTodos() {
    todoList.innerHTML = "";

    let todos = JSON.parse(localStorage.getItem("todos")) || [];

    // Sortierung nur Anzeige
    todos.sort((a, b) => getPriorityRank(a) - getPriorityRank(b));

    todos.forEach(todo => {

        const div = document.createElement("div");
        div.className = "todo-item";

        if (todo.done) div.classList.add("done");

        // -------------------- MULTI SELECT --------------------
        div.addEventListener("click", () => {

            if (selectedIds.includes(todo.id)) {
                selectedIds = selectedIds.filter(id => id !== todo.id);
                div.classList.remove("selected");
            } else {
                selectedIds.push(todo.id);
                div.classList.add("selected");
            }
        });

        div.innerHTML = `
            <div class="todo-top">
                <h2>${escapeHtml(todo.titel)}</h2>
                <input type="checkbox" ${todo.done ? "checked" : ""} class="done-checkbox">
            </div>

            <p>${escapeHtml(todo.beschreibung || "")}</p>

            <div class="meta">
                <span>${todo.art?.trim() ? todo.art : "Nicht ausgewählt"}</span>

                <span>${todo.autor?.trim() ? todo.autor : "Nicht ausgewählt"}</span>

                <span>${todo.kathegorie?.trim() ? todo.kathegorie : "Nicht ausgewählt"}</span>

                <span>
                    ${
                        Array.isArray(todo.prioritaet) && todo.prioritaet.length > 0
                            ? todo.prioritaet.join(", ")
                            : "Nicht ausgewählt"
                    }
                </span>


                <span>${todo.startdatum ? "Start: " + todo.startdatum : "Start: Nicht ausgewählt"}</span>

                <span>${todo.enddatum ? "Ende: " + todo.enddatum : "Ende: Nicht ausgewählt"}</span>
            </div>
        `;

        // DONE
        div.querySelector(".done-checkbox").addEventListener("click", (e) => {
            e.stopPropagation();

            let todos = JSON.parse(localStorage.getItem("todos")) || [];

            const i = todos.findIndex(t => t.id === todo.id);
            todos[i].done = e.target.checked;

            localStorage.setItem("todos", JSON.stringify(todos));

            renderTodos();
            updateProgress();
        });

        todoList.appendChild(div);
    });

    updateProgress();
}


// -------------------- DELETE (MULTI) --------------------
document.querySelector(".left-button").addEventListener("click", () => {

    let todos = JSON.parse(localStorage.getItem("todos")) || [];

    todos = todos.filter(t => !selectedIds.includes(t.id));

    localStorage.setItem("todos", JSON.stringify(todos));

    selectedIds = [];

    renderTodos();
    updateProgress();
});


// -------------------- EDIT (ONLY 1) --------------------
document.querySelector(".right-button").addEventListener("click", () => {

    if (selectedIds.length !== 1) {
        alert("Bitte genau 1 Todo zum Bearbeiten auswählen!");
        return;
    }

    let todos = JSON.parse(localStorage.getItem("todos")) || [];

    const todo = todos.find(t => t.id === selectedIds[0]);

    if (!todo) return;

    titel.value = todo.titel;
    beschreibung.value = todo.beschreibung;
    autor.value = todo.autor;
    kathegorie.value = todo.kathegorie;
    startdatum.value = todo.startdatum;
    enddatum.value = todo.enddatum;

    document.querySelectorAll('input[name="art"]').forEach(r => {
        r.checked = r.value === todo.art;
    });

    document.querySelectorAll('input[name="prioritaet"]').forEach(c => {
        c.checked = todo.prioritaet.includes(c.value);
    });

    editId = todo.id;
});


// -------------------- PRIORITY SORT --------------------
function getPriorityRank(todo) {
    const w = todo.prioritaet?.includes("wichtig");
    const d = todo.prioritaet?.includes("dringend");

    if (w && d) return 0;
    if (w) return 1;
    if (d) return 2;
    return 3;
}


// -------------------- PROGRESS --------------------
function updateProgress() {
    let todos = JSON.parse(localStorage.getItem("todos")) || [];

    if (!todos.length) {
        document.getElementById("progress").textContent = "0%";
        return;
    }

    const done = todos.filter(t => t.done).length;
    document.getElementById("progress").textContent =
        Math.round((done / todos.length) * 100) + "%";
}


// -------------------- HELPER --------------------
function escapeHtml(text) {
    return String(text).replace(/[&<>"]/g, m => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;"
    }[m]));
}