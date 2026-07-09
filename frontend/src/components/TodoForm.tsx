interface TodoFormProps {
  onAdd: (title: string) => Promise<void>;
}

export function TodoForm({ onAdd }: TodoFormProps) {
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const input = form.elements.namedItem('title') as HTMLInputElement;
    const title = input.value.trim();
    if (!title) return;

    await onAdd(title);
    input.value = '';
  };

  return (
    <form className="todo-form" onSubmit={(e) => void handleSubmit(e)}>
      <input
        name="title"
        type="text"
        placeholder="What needs to be done?"
        maxLength={500}
        required
        autoComplete="off"
      />
      <button type="submit">Add</button>
    </form>
  );
}
