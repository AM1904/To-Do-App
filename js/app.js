document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const taskInput = document.getElementById('task-input');
    const addTaskBtn = document.getElementById('add-task-btn');
    const taskList = document.getElementById('task-list');
    const envDisplay = document.getElementById('env-display');
    const deployTimeDisplay = document.getElementById('deploy-time-display');

    // Display Environment Info
    if (typeof ENVIRONMENT !== 'undefined') {
        envDisplay.textContent = ENVIRONMENT;
    } else {
        envDisplay.textContent = 'Unknown';
    }

    if (typeof DEPLOYED_AT !== 'undefined') {
        deployTimeDisplay.textContent = DEPLOYED_AT;
    } else {
        deployTimeDisplay.textContent = 'Unknown';
    }

    // Load Tasks from LocalStorage
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

    // Render Tasks
    function renderTasks() {
        taskList.innerHTML = '';
        tasks.forEach((task, index) => {
            const li = document.createElement('li');
            li.className = `task-item ${task.completed ? 'completed' : ''}`;

            li.innerHTML = `
                <div class="task-content">
                    <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} data-index="${index}">
                    <span class="task-text">${escapeHtml(task.text)}</span>
                </div>
                <button class="delete-btn" data-index="${index}">Delete</button>
            `;
            taskList.appendChild(li);
        });
    }

    // Add Task
    function addTask() {
        const text = taskInput.value.trim();
        if (text) {
            tasks.push({ text, completed: false });
            saveTasks();
            renderTasks();
            taskInput.value = '';
        }
    }

    // Toggle Complete
    function toggleComplete(index) {
        tasks[index].completed = !tasks[index].completed;
        saveTasks();
        renderTasks();
    }

    // Delete Task
    function deleteTask(index) {
        tasks.splice(index, 1);
        saveTasks();
        renderTasks();
    }

    // Save to LocalStorage
    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }

    // Helper: Escape HTML to prevent XSS
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Event Listeners
    addTaskBtn.addEventListener('click', addTask);

    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTask();
        }
    });

    taskList.addEventListener('click', (e) => {
        if (e.target.classList.contains('delete-btn')) {
            const index = parseInt(e.target.getAttribute('data-index'));
            deleteTask(index);
        } else if (e.target.classList.contains('task-checkbox')) {
            const index = parseInt(e.target.getAttribute('data-index'));
            toggleComplete(index);
        }
    });

    // Initial Render
    renderTasks();
});
