let db = JSON.parse(localStorage.getItem('todo_vscode_v1')) || {
    lastDate: new Date().toDateString(),
    currentTasks: []
};

function toggleNav() {
    const m = document.getElementById('navMenu');
    m.style.display = (m.style.display === 'block') ? 'none' : 'block';
}

function showPage(id) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active-page'));
    document.getElementById(id).classList.add('active-page');
    if (id === 'calendar-page') renderCalendar();
    toggleNav();
}

function renderCalendar() {
    const grid = document.getElementById('calendarGrid');
    grid.innerHTML = '';
    for (let i = 1; i <= 31; i++) {
        const day = document.createElement('div');
        day.className = 'cal-day';
        day.innerText = i;
        day.onclick = () => {
            document.getElementById('historyMsg').innerText = `Archived content for Jan ${i}.`;
        };
        grid.appendChild(day);
    }
}

function toggleTheme() {
    const isDark = document.body.classList.toggle('dark-theme');
    document.getElementById('theme-text').innerText = `Dark Mode: ${isDark ? 'On' : 'Off'}`;
}

function toggleModal(show) { document.getElementById('addModal').style.display = show ? 'flex' : 'none'; }

function addNewTask() {
    const val = document.getElementById('taskInput').value;
    if(!val) return;
    db.currentTasks.push({ id: Date.now(), text: val, status: 'pending' });
    document.getElementById('taskInput').value = '';
    toggleModal(false);
    save(); render();
}

function deleteTask(id) {
    db.currentTasks = db.currentTasks.filter(t => t.id !== id);
    save(); render();
}

function completeTask(id) {
    const task = db.currentTasks.find(t => t.id === id);
    if(task) task.status = 'done';
    save(); render();
}

function save() { localStorage.setItem('todo_vscode_v1', JSON.stringify(db)); }

function render() {
    const todo = document.getElementById('todoContainer');
    const done = document.getElementById('doneContainer');
    todo.innerHTML = ''; done.innerHTML = '';
    db.currentTasks.forEach(t => {
        const item = document.createElement('div');
        item.className = 'task-item';
        if(t.status === 'pending') {
            item.innerHTML = `<div><span class="delete-x" onclick="deleteTask(${t.id})">X</span>${t.text}</div><button class="done-btn" onclick="completeTask(${t.id})">Done</button>`;
            todo.appendChild(item);
        } else {
            item.innerHTML = `<span>${t.text}</span><span style="color:green; margin-left:10px;">✓</span>`;
            done.appendChild(item);
        }
    });
}

const today = new Date().toDateString();
if (db.lastDate !== today) { db.currentTasks = []; db.lastDate = today; save(); }
render();