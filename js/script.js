/* -------------------------------------------------------------
   To-Do List Life Dashboard - script.js
   Dynamic, config-driven. Coding Camp Assignment.
   ------------------------------------------------------------- */

/* ==========================================================================
   0. App Config — tweak behavior from one place
   ========================================================================== */
const CONFIG = {
  timer: {
    defaultMinutes: 25,       // Change this to adjust focus duration
    circleRadius: 90,         // Must match SVG r attribute
  },

  greeting: [
    { from: 5,  to: 12, text: 'Good Morning' },
    { from: 12, to: 17, text: 'Good Afternoon' },
    { from: 17, to: 21, text: 'Good Evening' },
    { from: 21, to: 24, text: 'Good Night' },
    { from: 0,  to: 5,  text: 'Good Night' },
  ],

  defaultName: 'Student',

  toast: {
    duration: 3000, // ms before toast disappears
    icons: {
      warning: `<svg fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>`,
      info:    `<svg fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`,
      success: `<svg fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"></polyline></svg>`,
    },
  },

  defaultTasks: [
    { id: 1, text: 'Review Coding Camp syllabus', completed: true },
    { id: 2, text: 'Complete JS Local Storage challenges', completed: false },
  ],

  defaultLinks: [
    { id: 1, name: 'GitHub', url: 'https://github.com' },
    { id: 2, name: 'Google', url: 'https://google.com' },
  ],

  storage: {
    theme:  'dashboard-theme',
    name:   'dashboard-name',
    tasks:  'dashboard-tasks',
    links:  'dashboard-links',
  },
};

/* ==========================================================================
   1. Utility Helpers
   ========================================================================== */

/** Escape HTML special chars to prevent XSS */
function escapeHtml(text) {
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
  return String(text).replace(/[&<>"']/g, m => map[m]);
}

/** Ensure URL has a protocol prefix */
function normalizeUrl(url) {
  const trimmed = url.trim();
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

/** Extract hostname from a URL string, returns '' on failure */
function getHostname(urlStr) {
  try {
    return new URL(normalizeUrl(urlStr)).hostname;
  } catch {
    return '';
  }
}

/** Load JSON from localStorage, return fallback on parse error or missing key */
function storageGet(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

/** Save value as JSON to localStorage */
function storageSet(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

/* ==========================================================================
   2. DOM Cache — query once, reuse everywhere
   ========================================================================== */
const DOM = {
  clock:          document.getElementById('clock'),
  date:           document.getElementById('date'),
  greetingWord:   document.getElementById('greeting-word'),
  userName:       document.getElementById('user-name'),
  themeToggle:    document.getElementById('theme-toggle'),

  timerTime:      document.getElementById('timer-time'),
  timerProgress:  document.getElementById('timer-progress'),
  timerStart:     document.getElementById('timer-start'),
  timerStop:      document.getElementById('timer-stop'),
  timerReset:     document.getElementById('timer-reset'),

  todoForm:       document.getElementById('todo-form'),
  todoInput:      document.getElementById('todo-input'),
  todoList:       document.getElementById('todo-list'),

  linksGrid:      document.getElementById('quick-links-grid'),
  addLinkForm:    document.getElementById('add-link-form'),
  linkName:       document.getElementById('link-name'),
  linkUrl:        document.getElementById('link-url'),

  toastContainer: document.getElementById('toast-container'),
};

/* ==========================================================================
   3. Theme
   ========================================================================== */
function initTheme() {
  const saved = storageGet(CONFIG.storage.theme, 'light');
  document.documentElement.setAttribute('data-theme', saved);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  storageSet(CONFIG.storage.theme, next);
  showToast(`Switched to ${next} mode`, 'info');
}

DOM.themeToggle.addEventListener('click', toggleTheme);

/* ==========================================================================
   4. Clock, Date & Greeting
   ========================================================================== */
function getGreeting(hour) {
  const match = CONFIG.greeting.find(g => hour >= g.from && hour < g.to);
  return match ? match.text : 'Hello';
}

function updateClock() {
  const now   = new Date();
  const h     = String(now.getHours()).padStart(2, '0');
  const m     = String(now.getMinutes()).padStart(2, '0');
  const s     = String(now.getSeconds()).padStart(2, '0');
  DOM.clock.textContent = `${h}:${m}:${s}`;

  DOM.date.textContent = now.toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });

  const greeting = getGreeting(now.getHours());
  if (DOM.greetingWord.textContent !== greeting) {
    DOM.greetingWord.textContent = greeting;
  }
}

function initCustomName() {
  DOM.userName.textContent = storageGet(CONFIG.storage.name, CONFIG.defaultName);

  DOM.userName.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); DOM.userName.blur(); }
  });

  DOM.userName.addEventListener('blur', () => {
    let name = DOM.userName.textContent.trim();
    if (!name) name = 'Student';
    if (name.length > 20) name = name.slice(0, 20);
    DOM.userName.textContent = name;
    storageSet(CONFIG.storage.name, name);
  });
}

updateClock();
setInterval(updateClock, 1000);

/* ==========================================================================
   5. Toast Notifications
   ========================================================================== */
function showToast(message, type = 'warning') {
  const icon = CONFIG.toast.icons[type] ?? CONFIG.toast.icons.warning;
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `${icon}<span>${escapeHtml(message)}</span>`;
  DOM.toastContainer.appendChild(toast);
  setTimeout(() => toast.remove(), CONFIG.toast.duration);
}

/* ==========================================================================
   6. Focus Timer
   ========================================================================== */
const TIMER = (() => {
  const DURATION    = CONFIG.timer.defaultMinutes * 60;
  const CIRCUMFERENCE = 2 * Math.PI * CONFIG.timer.circleRadius;

  let timeLeft = DURATION;
  let intervalId = null;

  DOM.timerProgress.style.strokeDasharray = CIRCUMFERENCE;

  function render() {
    const mins = Math.floor(timeLeft / 60);
    const secs = timeLeft % 60;
    DOM.timerTime.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    const offset = CIRCUMFERENCE * (1 - timeLeft / DURATION);
    DOM.timerProgress.style.strokeDashoffset = offset;
  }

  function setButtons(running) {
    DOM.timerStart.disabled = running;
    DOM.timerStop.disabled  = !running;
  }

  function stop() {
    if (!intervalId) return;
    clearInterval(intervalId);
    intervalId = null;
    setButtons(false);
  }

  function start() {
    if (intervalId) return;
    DOM.timerTime.classList.remove('timer-complete-animation');
    setButtons(true);

    intervalId = setInterval(() => {
      if (timeLeft > 0) {
        timeLeft--;
        render();
      } else {
        stop();
        finish();
      }
    }, 1000);
  }

  function reset() {
    stop();
    timeLeft = DURATION;
    render();
    DOM.timerTime.classList.remove('timer-complete-animation');
  }

  function playBeep() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const notes = [
        { freq: 660, delay: 0,   dur: 0.3 },
        { freq: 880, delay: 0.15, dur: 0.4 },
      ];
      notes.forEach(({ freq, delay, dur }) => {
        const osc  = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
        gain.gain.setValueAtTime(0.15, ctx.currentTime + delay);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + delay + dur);
        osc.start(ctx.currentTime + delay);
        osc.stop(ctx.currentTime + delay + dur);
      });
    } catch (err) {
      console.warn('Audio playback blocked:', err);
    }
  }

  function finish() {
    playBeep();
    DOM.timerTime.classList.add('timer-complete-animation');
    showToast("Time's up! Great focus!", 'info');
  }

  // Wire up buttons
  DOM.timerStart.addEventListener('click', start);
  DOM.timerStop.addEventListener('click', stop);
  DOM.timerReset.addEventListener('click', reset);

  render(); // initial display
})();

/* ==========================================================================
   7. To-Do List
   ========================================================================== */
const TODO = (() => {
  let tasks = [];

  function load() {
    tasks = storageGet(CONFIG.storage.tasks, CONFIG.defaultTasks);
    render();
  }

  function save() {
    storageSet(CONFIG.storage.tasks, tasks);
  }

  function render() {
    DOM.todoList.innerHTML = '';

    if (tasks.length === 0) {
      DOM.todoList.innerHTML = `
        <li class="todo-empty-state">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="8" y1="12" x2="16" y2="12"></line>
          </svg>
          <p>No tasks yet. Add something above!</p>
        </li>`;
      return;
    }

    tasks.forEach((task, index) => {
      const li = buildTaskItem(task, index);
      DOM.todoList.appendChild(li);
    });
  }

  /** Build a single <li> for a task */
  function buildTaskItem(task, index) {
    const li = document.createElement('li');
    li.className = `todo-item${task.completed ? ' completed' : ''}`;
    li.dataset.id    = task.id;
    li.draggable     = true;

    li.innerHTML = `
      <div class="todo-left">
        <label class="checkbox-container">
          <input type="checkbox" ${task.completed ? 'checked' : ''}>
          <span class="checkmark"></span>
        </label>
        <span class="todo-text" spellcheck="false">${escapeHtml(task.text)}</span>
      </div>
      <div class="todo-actions">
        <button class="btn btn-secondary btn-icon-only edit-btn" title="Edit Task">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
            <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
          </svg>
        </button>
        <button class="btn btn-danger btn-icon-only delete-btn" title="Delete Task">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          </svg>
        </button>
      </div>`;

    const checkbox = li.querySelector('input[type="checkbox"]');
    const editBtn  = li.querySelector('.edit-btn');
    const delBtn   = li.querySelector('.delete-btn');
    const textSpan = li.querySelector('.todo-text');

    checkbox.addEventListener('change', () => toggle(task.id));
    delBtn.addEventListener('click', () => remove(task.id));
    editBtn.addEventListener('click', () => handleEdit(task.id, textSpan, editBtn, li));

    // Drag-to-reorder events
    li.addEventListener('dragstart', onDragStart);
    li.addEventListener('dragover',  onDragOver);
    li.addEventListener('drop',      onDrop);
    li.addEventListener('dragend',   onDragEnd);

    return li;
  }

  function add(e) {
    e.preventDefault();
    const text = DOM.todoInput.value.trim();
    if (!text) return;

    if (tasks.some(t => t.text.toLowerCase() === text.toLowerCase())) {
      showToast('Duplicate task! Already in your list.', 'warning');
      return;
    }

    tasks.push({ id: Date.now(), text, completed: false });
    save();
    render();
    DOM.todoInput.value = '';
  }

  function toggle(id) {
    const task = tasks.find(t => t.id === id);
    if (task) { task.completed = !task.completed; save(); render(); }
  }

  function remove(id) {
    tasks = tasks.filter(t => t.id !== id);
    save();
    render();
  }

  function handleEdit(id, textSpan, editBtn, li) {
    const isEditing = li.classList.contains('editing');

    if (isEditing) {
      const newText = textSpan.textContent.trim();
      if (!newText) { showToast('Task cannot be empty!', 'warning'); return; }

      if (tasks.some(t => t.id !== id && t.text.toLowerCase() === newText.toLowerCase())) {
        showToast('A task with that name already exists!', 'warning');
        return;
      }

      const task = tasks.find(t => t.id === id);
      if (task) { task.text = newText; save(); }

      li.classList.remove('editing');
      textSpan.contentEditable = 'false';
      editBtn.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
          <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
        </svg>`;
      editBtn.className = 'btn btn-secondary btn-icon-only edit-btn';
      editBtn.title = 'Edit Task';
    } else {
      li.classList.add('editing');
      textSpan.contentEditable = 'true';
      textSpan.focus();

      const range = document.createRange();
      range.selectNodeContents(textSpan);
      range.collapse(false);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);

      textSpan.onkeydown = e => {
        if (e.key === 'Enter') { e.preventDefault(); handleEdit(id, textSpan, editBtn, li); }
        if (e.key === 'Escape') { textSpan.textContent = tasks.find(t => t.id === id)?.text ?? ''; li.classList.remove('editing'); textSpan.contentEditable = 'false'; render(); }
      };

      editBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
      editBtn.className = 'btn btn-primary btn-icon-only edit-btn';
      editBtn.title = 'Save Task';
    }
  }

  /* --- Drag-to-reorder helpers --- */
  let dragSrcIndex = null;

  function getItemIndex(li) {
    return [...DOM.todoList.querySelectorAll('.todo-item')].indexOf(li);
  }

  function onDragStart(e) {
    dragSrcIndex = getItemIndex(this);
    this.style.opacity = '0.5';
    e.dataTransfer.effectAllowed = 'move';
  }

  function onDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    this.style.borderColor = 'var(--accent-color)';
  }

  function onDrop(e) {
    e.stopPropagation();
    const destIndex = getItemIndex(this);
    if (dragSrcIndex !== null && dragSrcIndex !== destIndex) {
      const [moved] = tasks.splice(dragSrcIndex, 1);
      tasks.splice(destIndex, 0, moved);
      save();
      render();
    }
    return false;
  }

  function onDragEnd() {
    this.style.opacity = '';
    DOM.todoList.querySelectorAll('.todo-item').forEach(li => { li.style.borderColor = ''; });
    dragSrcIndex = null;
  }

  DOM.todoForm.addEventListener('submit', add);
  return { load };
})();

/* ==========================================================================
   8. Quick Links
   ========================================================================== */
const LINKS = (() => {
  let links = [];

  function load() {
    links = storageGet(CONFIG.storage.links, CONFIG.defaultLinks);
    render();
  }

  function save() {
    storageSet(CONFIG.storage.links, links);
  }

  function render() {
    DOM.linksGrid.innerHTML = '';

    if (links.length === 0) {
      DOM.linksGrid.innerHTML = `
        <div style="grid-column:1/-1;text-align:center;color:var(--text-secondary);opacity:.8;font-size:.85rem;padding:10px 0">
          No links yet. Add one below.
        </div>`;
      return;
    }

    links.forEach(link => {
      const a = buildLinkItem(link);
      DOM.linksGrid.appendChild(a);
    });
  }

  function buildLinkItem(link) {
    const hostname   = getHostname(link.url);
    const faviconUrl = hostname
      ? `https://www.google.com/s2/favicons?sz=64&domain=${hostname}`
      : '';

    // Fallback SVG for broken favicons
    const fallbackSvg = `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%236366f1' stroke-width='2'><path d='M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71'/><path d='M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71'/></svg>`;

    const a = document.createElement('a');
    a.href      = link.url;
    a.target    = '_blank';
    a.rel       = 'noopener noreferrer';
    a.className = 'link-item';

    a.innerHTML = `
      <img src="${faviconUrl}" alt="" class="link-favicon" onerror="this.src='${fallbackSvg}'">
      <span>${escapeHtml(link.name)}</span>
      <button class="link-delete-btn" title="Delete Link" aria-label="Delete ${escapeHtml(link.name)}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      </button>`;

    a.querySelector('.link-delete-btn').addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      remove(link.id);
    });

    return a;
  }

  function add(e) {
    e.preventDefault();
    const name   = DOM.linkName.value.trim();
    const urlRaw = DOM.linkUrl.value.trim();
    if (!name || !urlRaw) return;

    const url = normalizeUrl(urlRaw);
    if (!getHostname(url)) {
      showToast('Please enter a valid website address!', 'warning');
      return;
    }

    links.push({ id: Date.now(), name, url });
    save();
    render();
    DOM.linkName.value = '';
    DOM.linkUrl.value  = '';
  }

  function remove(id) {
    links = links.filter(l => l.id !== id);
    save();
    render();
  }

  DOM.addLinkForm.addEventListener('submit', add);
  return { load };
})();

/* ==========================================================================
   9. App Boot
   ========================================================================== */
window.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initCustomName();
  TODO.load();
  LINKS.load();
});
