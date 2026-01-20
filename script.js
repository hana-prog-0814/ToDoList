const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

let db = JSON.parse(localStorage.getItem('planner_db_vUltimate')) || {
    lastDate: new Date().toDateString(),
    currentTasks: [],
    history: {} 
};

function init() {
    checkDayReset();
    const now = new Date();
    document.getElementById('yearSelector').value = now.getFullYear();
    document.getElementById('monthSelector').value = now.getMonth();
    render();
    updateStorageMeter();
}

function updateDateDisplay() {
    const options = { weekday: 'long', day: 'numeric', month: 'short' };
    document.getElementById('display-date').innerText = new Date().toLocaleDateString('en-GB', options);
}

function checkDayReset() {
    const todayStr = new Date().toDateString();
    if (db.lastDate !== todayStr) {
        const lastDateObj = new Date(db.lastDate);
        const historyKey = `${lastDateObj.getFullYear()}-${lastDateObj.getMonth()}-${lastDateObj.getDate()}`;
        db.history[historyKey] = [...db.currentTasks];
        db.currentTasks = [];
        db.lastDate = todayStr;
        save();
    }
    updateDateDisplay();
}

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

function toggleTheme() {
    const isDark = document.body.classList.toggle('dark-theme');
    document.getElementById('theme-text').innerText = `Dark Mode: ${isDark ? 'On' : 'Off'}`;
}

function toggleModal(show) { document.getElementById('addModal').style.display = show ? 'flex' : 'none'; }

function addNewTask() {
    const input = document.getElementById('taskInput');
    if(!input.value) return;
    db.currentTasks.push({ id: Date.now(), text: input.value, status: 'pending' });
    input.value = ''; toggleModal(false);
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

function render() {
    const todo = document.getElementById('todoContainer');
    const done = document.getElementById('doneContainer');
    todo.innerHTML = ''; done.innerHTML = '';
    db.currentTasks.forEach(t => {
        const div = document.createElement('div');
        div.className = 'task-item';
        if(t.status === 'pending') {
            div.innerHTML = `<div><span class="delete-x" onclick="deleteTask(${t.id})">X</span>${t.text}</div><button onclick="completeTask(${t.id})" style="cursor:pointer; background:none; border:1px solid #000; color:var(--text);">Done</button>`;
            todo.appendChild(div);
        } else {
            div.innerHTML = `<span>${t.text}</span><span style="color:var(--accent); font-weight:bold;">✓</span>`;
            done.appendChild(div);
        }
    });
}

function renderCalendar() {
    const selYear = document.getElementById('yearSelector').value;
    const selMonth = parseInt(document.getElementById('monthSelector').value);
    const grid = document.getElementById('calendarGrid');
    const now = new Date();
    grid.innerHTML = '';
    const days = new Date(selYear, selMonth + 1, 0).getDate();
    for (let d = 1; d <= days; d++) {
        const day = document.createElement('div');
        day.className = 'cal-day';
        const key = `${selYear}-${selMonth}-${d}`;
        if (now.getFullYear() == selYear && now.getMonth() === selMonth && now.getDate() === d) day.classList.add('today-highlight');
        if (db.history[key]) day.classList.add('has-data');
        day.innerText = d;
        day.onclick = () => {
            const tasks = db.history[key];
            const box = document.getElementById('historyDetail');
            if (!tasks || tasks.length === 0) box.innerHTML = `<h3>${monthNames[selMonth]} ${d}, ${selYear}</h3><p>No tasks saved.</p>`;
            else {
                const done = tasks.filter(t => t.status === 'done').length;
                box.innerHTML = `<h3>${monthNames[selMonth]} ${d}</h3><p>Score: ${done}/${tasks.length}</p><ul style="padding-left:20px;">${tasks.map(t => `<li>${t.status==='done'?'✅':'❌'} ${t.text}</li>`).join('')}</ul>`;
            }
        };
        grid.appendChild(day);
    }
}

function updateStorageMeter() {
    const stringData = JSON.stringify(db);
    const bytes = new TextEncoder().encode(stringData).length;
    const percentage = (bytes / 5000000 * 100).toFixed(2);
    document.getElementById('meterFill').style.width = percentage + "%";
    document.getElementById('meterText').innerText = `${bytes} bytes used (${percentage}% of 5MB)`;
}

function exportData() {
    navigator.clipboard.writeText(JSON.stringify(db)).then(() => alert("Backup code copied to clipboard!"));
}

function importData() {
    const code = prompt("Paste your backup code:");
    if (!code) return;
    try {
        db = JSON.parse(code); save(); location.reload();
    } catch (e) { alert("Invalid backup code."); }
}

function save() { 
    localStorage.setItem('planner_db_vUltimate', JSON.stringify(db));
    updateStorageMeter(); 
}
init();