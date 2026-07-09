import { useCallback, useEffect, useState } from "react";
import { todoApi } from "./api";
import { Footer } from "./components/Footer";
import { StatusMessage } from "./components/StatusMessage";
import { TodoForm } from "./components/TodoForm";
import { TodoList } from "./components/TodoList";
import type { Todo } from "./types";

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Unknown error";
}

export default function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [status, setStatus] = useState("");
  const [isError, setIsError] = useState(false);

  const loadTodos = useCallback(async () => {
    try {
      const data = await todoApi.list();
      setTodos(data?.todos ?? []);
      setStatus("");
      setIsError(false);
    } catch (error) {
      setStatus(getErrorMessage(error));
      setIsError(true);
    }
  }, []);

  useEffect(() => {
    void loadTodos();
  }, [loadTodos]);

  const handleAdd = async (title: string) => {
    try {
      await todoApi.create(title);
      await loadTodos();
    } catch (error) {
      setStatus(getErrorMessage(error));
      setIsError(true);
    }
  };

  const handleToggle = async (id: string, completed: boolean) => {
    try {
      await todoApi.update(id, { completed });
      await loadTodos();
    } catch (error) {
      setStatus(getErrorMessage(error));
      setIsError(true);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await todoApi.remove(id);
      await loadTodos();
    } catch (error) {
      setStatus(getErrorMessage(error));
      setIsError(true);
    }
  };

  const remainingCount = todos.filter((todo) => !todo.completed).length;

  return (
    <main className="container">
      <header>
        <h1>Todo List</h1>
        <p className="subtitle">Simple app, production-grade ops.</p>
        <p className="subtitle">
          This app is intended to recreate CI/CD pipelines.
        </p>
        <p>
          You can view my linkedin profile{" "}
          <a href="https://www.linkedin.com/in/miguelrico/">here</a>
        </p>
      </header>

      <TodoForm onAdd={handleAdd} />
      <StatusMessage message={status} isError={isError} />
      <TodoList todos={todos} onToggle={handleToggle} onDelete={handleDelete} />
      <Footer remainingCount={remainingCount} />
    </main>
  );
}
