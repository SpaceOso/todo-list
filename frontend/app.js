const API_BASE = window.location.origin;

const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const list = document.getElementById('todo-list');
const status = document.getElementById('status');
const count = document.getElementById('todo-count');

function setStatus(message, isError = false) {
  status.textContent = message;
  status.className = isError ? 'status error' : 'status';
}

async function api(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }

  if (res.status === 204) return null;
  return res.json();
}

function renderTodos(todos) {
  list.innerHTML = '';
  todos.forEach((todo) => {
    const li = document.createElement('li');
    li.className = todo.completed ? 'completed' : '';
    li.dataset.id = todo.id;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = todo.completed;
    checkbox.addEventListener('change', () => toggleTodo(todo.id, checkbox.checked));

    const span = document.createElement('span');
    span.textContent = todo.title;

    const delBtn = document.createElement('button');
    delBtn.className = 'delete';
    delBtn.textContent = '×';
    delBtn.setAttribute('aria-label', `Delete ${todo.title}`);
    delBtn.addEventListener('click', () => deleteTodo(todo.id));

    li.append(checkbox, span, delBtn);
    list.appendChild(li);
  });

  const remaining = todos.filter((t) => !t.completed).length;
  count.textContent = `${remaining} item${remaining === 1 ? '' : 's'} remaining`;
}

async function loadTodos() {
  try {
    const data = await api('/api/todos');
    renderTodos(data.todos);
    setStatus('');
  } catch (err) {
    setStatus(err.message, true);
  }
}

async function createTodo(title) {
  try {
    await api('/api/todos', { method: 'POST', body: JSON.stringify({ title }) });
    input.value = '';
    await loadTodos();
  } catch (err) {
    setStatus(err.message, true);
  }
}

async function toggleTodo(id, completed) {
  try {
    await api(`/api/todos/${id}`, { method: 'PATCH', body: JSON.stringify({ completed }) });
    await loadTodos();
  } catch (err) {
    setStatus(err.message, true);
  }
}

async function deleteTodo(id) {
  try {
    await api(`/api/todos/${id}`, { method: 'DELETE' });
    await loadTodos();
  } catch (err) {
    setStatus(err.message, true);
  }
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const title = input.value.trim();
  if (title) createTodo(title);
});

loadTodos();
