document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const addForm = document.getElementById('addForm');
    const taskInput = document.getElementById('taskInput');
    const addBtn = document.getElementById('addBtn');
    const taskList = document.getElementById('taskList');
    const taskCountSpan = document.getElementById('taskCount');
    const clearCompletedBtn = document.getElementById('clearCompletedBtn');
    const filterBtns = document.querySelectorAll('.filter-btn');

    // App State Context
    let tasks = JSON.parse(localStorage.getItem('modern_tasks')) || [];
    let currentFilter = 'all'; // 'all' | 'active' | 'completed'

    // Save tasks to Local Storage
    const saveTasks = () => {
        localStorage.setItem('modern_tasks', JSON.stringify(tasks));
        updateStats();
    };

    // Update Tasks Counter
    const updateStats = () => {
        const activeTasks = tasks.filter(t => !t.completed).length;
        taskCountSpan.textContent = `${activeTasks} item${activeTasks !== 1 ? 's' : ''} left`;
        
        // Show/Hide "Clear Completed" based on if any are completed
        const hasCompleted = tasks.some(t => t.completed);
        clearCompletedBtn.style.opacity = hasCompleted ? '1' : '0';
        clearCompletedBtn.style.pointerEvents = hasCompleted ? 'auto' : 'none';
        clearCompletedBtn.style.transition = 'var(--transition)';
    };

    // Render List to Document
    const renderTasks = () => {
        taskList.innerHTML = '';

        let filteredTasks = tasks;
        if (currentFilter === 'active') {
            filteredTasks = tasks.filter(t => !t.completed);
        } else if (currentFilter === 'completed') {
            filteredTasks = tasks.filter(t => t.completed);
        }

        if (filteredTasks.length === 0) {
            taskList.innerHTML = `
                <div class="empty-state">
                    <i class="ph ph-clipboard-text"></i>
                    <p>${getEmptyStateMessage()}</p>
                </div>
            `;
            updateStats();
            return;
        }

        filteredTasks.forEach(task => {
            const li = document.createElement('li');
            li.className = `task-item ${task.completed ? 'completed' : ''}`;
            li.setAttribute('data-id', task.id);

            li.innerHTML = `
                <label class="checkbox-wrapper">
                    <input type="checkbox" ${task.completed ? 'checked' : ''} onchange="toggleTask(${task.id})">
                </label>
                <div class="task-content">${escapeHTML(task.text)}</div>
                <button class="delete-btn" onclick="deleteTask(${task.id})" aria-label="Delete task">
                    <i class="ph ph-trash"></i>
                </button>
            `;
            taskList.appendChild(li);
        });

        // Add a slight animation cascade for new renders
        const items = taskList.querySelectorAll('.task-item');
        items.forEach((item, index) => {
            item.style.animationDelay = `${index * 0.05}s`;
        });

        updateStats();
    };

    const getEmptyStateMessage = () => {
        if (currentFilter === 'active') return "No active tasks right now.";
        if (currentFilter === 'completed') return "You haven't completed any tasks yet.";
        return "You're all caught up!";
    };

    const escapeHTML = (str) => {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag])
        );
    };

    // Add new Task
    const addTask = () => {
        const text = taskInput.value.trim();
        if (text === '') return;

        const newTask = {
            id: Date.now(),
            text: text,
            completed: false
        };

        tasks.unshift(newTask); // Add to beginning
        taskInput.value = '';
        saveTasks();
        
        // Reset filter to 'all' when adding so user can see what they just typed
        if(currentFilter !== 'all') {
            document.querySelector('[data-filter="all"]').click();
        } else {
            renderTasks();
        }
    };

    // Toggle Task completion
    window.toggleTask = (id) => {
        tasks = tasks.map(task => {
            if (task.id === id) {
                return { ...task, completed: !task.completed };
            }
            return task;
        });
        saveTasks();
        
        // Timeout allows animation to play out before filtering out
        setTimeout(() => renderTasks(), 300); 
    };

    // Delete a task
    window.deleteTask = (id) => {
        const item = document.querySelector(`.task-item[data-id="${id}"]`);
        if (item) {
            item.style.transform = 'translateY(10px)';
            item.style.opacity = '0';
            setTimeout(() => {
                tasks = tasks.filter(task => task.id !== id);
                saveTasks();
                renderTasks();
            }, 300); // Wait for dissolve animation
        }
    };

    // Clear all completed
    clearCompletedBtn.addEventListener('click', () => {
        const completedItems = document.querySelectorAll('.task-item.completed');
        
        // Animate them out first
        completedItems.forEach(item => {
            item.style.transform = 'translateY(10px)';
            item.style.opacity = '0';
        });

        setTimeout(() => {
            tasks = tasks.filter(task => !task.completed);
            saveTasks();
            renderTasks();
        }, 300);
    });

    // Event Listeners
    addForm.addEventListener('submit', (e) => {
        e.preventDefault();
        addTask();
    });

    filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            filterBtns.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            currentFilter = e.target.getAttribute('data-filter');
            renderTasks();
        });
    });

    // Initial render
    renderTasks();
});
