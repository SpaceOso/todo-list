import type { Todo } from './types';

const API_BASE = window.location.origin;

async function request<T>(path: string, options: RequestInit = {}): Promise<T | null> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string; message?: string };
    throw new Error(body.error || body.message || `Request failed (${res.status})`);
  }

  if (res.status === 204) return null;
  return res.json() as Promise<T>;
}

export const todoApi = {
  list: () => request<{ todos: Todo[] }>('/api/todos'),
  create: (title: string) =>
    request<Todo>('/api/todos', {
      method: 'POST',
      body: JSON.stringify({ title }),
    }),
  update: (id: string, data: { title?: string; completed?: boolean }) =>
    request<Todo>(`/api/todos/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  remove: (id: string) => request<void>(`/api/todos/${id}`, { method: 'DELETE' }),
};
