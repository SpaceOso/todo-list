import type { Todo } from '../types';

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string, completed: boolean) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function TodoItem({ todo, onToggle, onDelete }: TodoItemProps) {
  return (
    <li className={todo.completed ? 'completed' : ''} data-id={todo.id}>
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={(e) => void onToggle(todo.id, e.target.checked)}
        aria-label={`Mark "${todo.title}" as ${todo.completed ? 'incomplete' : 'complete'}`}
      />
      <span>{todo.title}</span>
      <button
        type="button"
        className="delete"
        aria-label={`Delete ${todo.title}`}
        onClick={() => void onDelete(todo.id)}
      >
        ×
      </button>
    </li>
  );
}
