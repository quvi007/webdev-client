"use client";
import { useState } from "react";
import { FaTrash } from "react-icons/fa";
import * as client from "./client";

export default function Todos() {
  const [todos, setTodos] = useState<client.Todo[]>([]);
  const [title, setTitle] = useState("New Todo");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  const run = async (action: () => Promise<void>) => {
    try {
      setError("");
      await action();
    } catch {
      setError("The request to /lab6/todos failed. Is the server running?");
    }
  };

  const findAll = () => run(async () => setTodos(await client.findAllTodos()));
  const findCompleted = () => run(async () => setTodos(await client.findCompletedTodos()));
  const create = () =>
    run(async () => {
      const created = await client.createTodo({ title, description, completed: false });
      setTodos([...todos, created]);
    });
  const toggle = (todo: client.Todo) =>
    run(async () => {
      const saved = await client.updateTodo({ ...todo, completed: !todo.completed });
      setTodos(todos.map((t) => (t._id === saved._id ? saved : t)));
    });
  const remove = (todo: client.Todo) =>
    run(async () => {
      await client.deleteTodo(todo._id);
      setTodos(todos.filter((t) => t._id !== todo._id));
    });

  return (
    <div id="wd-lab6-todos">
      <h3 className="text-2xl font-semibold my-4">Lab 6 todos (Mongoose CRUD)</h3>
      <div className="mb-3 flex max-w-xl flex-wrap gap-2">
        <button type="button" id="wd-lab6-find-all-todos" onClick={findAll}
          className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white">
          Find all
        </button>
        <button type="button" id="wd-lab6-find-completed-todos" onClick={findCompleted}
          className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white">
          Find completed
        </button>
      </div>
      <div className="mb-3 flex max-w-xl flex-wrap gap-2">
        <input id="wd-lab6-todo-title" value={title} placeholder="Title"
          onChange={(e) => setTitle(e.target.value)}
          className="rounded border border-neutral-300 px-2 py-1 text-sm" />
        <input id="wd-lab6-todo-description" value={description} placeholder="Description"
          onChange={(e) => setDescription(e.target.value)}
          className="flex-1 rounded border border-neutral-300 px-2 py-1 text-sm" />
        <button type="button" id="wd-lab6-create-todo" onClick={create}
          className="rounded bg-green-600 px-3 py-1.5 text-sm font-medium text-white">
          Create
        </button>
      </div>
      {error && <p className="mb-3 rounded bg-red-100 px-3 py-2 text-red-800">{error}</p>}
      <ul className="max-w-xl divide-y divide-gray-300 rounded border border-gray-300">
        {todos.map((todo) => (
          <li key={todo._id} className="flex items-center gap-2 p-2">
            <input type="checkbox" checked={todo.completed} onChange={() => toggle(todo)} />
            <span className={todo.completed ? "line-through" : ""}>{todo.title}</span>
            {todo.description && (
              <span className="text-sm text-neutral-500">— {todo.description}</span>
            )}
            <FaTrash onClick={() => remove(todo)}
              className="ml-auto cursor-pointer text-red-600" />
          </li>
        ))}
        {todos.length === 0 && <li className="p-2 text-neutral-500">No todos loaded.</li>}
      </ul>
      <hr className="my-4" />
    </div>
  );
}
