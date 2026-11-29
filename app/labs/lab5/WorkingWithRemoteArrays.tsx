"use client";
import { useState } from "react";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;

export default function WorkingWithRemoteArrays() {
  const API = `${HTTP_SERVER}/lab5/todos`;
  const [todo, setTodo] = useState({
    id: "1", title: "Task 1",
    description: "Description 1", completed: false,
  });
  return (
    <div id="wd-working-with-remote-arrays">
      <h3 className="text-2xl font-semibold my-4">Working with Arrays</h3>
      <h4 className="text-xl font-semibold mb-3">Retrieving Arrays</h4>
      <div className="mb-3">
        <a id="wd-retrieve-todos"
          className="rounded bg-blue-600 px-3 py-1.5 text-white"
          href={API}>
          Get Todos
        </a>
      </div>
      <h4 className="text-xl font-semibold mb-3">Retrieving an Item from an Array by ID</h4>
      <div className="flex items-center gap-3 mb-3">
        <a id="wd-retrieve-todo-by-id"
          className="rounded bg-blue-600 px-3 py-1.5 text-white"
          href={`${API}/${todo.id}`}>
          Get Todo by ID
        </a>
        <input id="wd-todo-id" value={todo.id}
          className="border border-gray-300 rounded px-3 py-1"
          onChange={(e) => setTodo({ ...todo, id: e.target.value })} />
      </div>
      <h4 className="text-xl font-semibold mb-3">Filtering Array Items</h4>
      <div className="mb-3">
        <a id="wd-retrieve-completed-todos"
          className="rounded bg-blue-600 px-3 py-1.5 text-white"
          href={`${API}?completed=true`}>
          Get Completed Todos
        </a>
      </div>
      <h4 className="text-xl font-semibold mb-3">Creating new Items in an Array</h4>
      <div className="mb-3">
        <a id="wd-create-todo"
          className="rounded bg-blue-600 px-3 py-1.5 text-white"
          href={`${API}/create`}>
          Create Todo
        </a>
      </div>
      <h4 className="text-xl font-semibold mb-3">Removing from an Array</h4>
      <div className="mb-3">
        <a id="wd-remove-todo"
          className="rounded bg-red-600 px-3 py-1.5 text-white"
          href={`${API}/${todo.id}/delete`}>
          Remove Todo with ID = {todo.id}
        </a>
      </div>
      <h4 className="text-xl font-semibold mb-3">Updating an Item in an Array</h4>
      <div className="flex items-center gap-3 mb-3">
        <a id="wd-update-todo-title"
          className="rounded bg-blue-600 px-3 py-1.5 text-white"
          href={`${API}/${todo.id}/title/${todo.title}`}>
          Update Todo
        </a>
        <input value={todo.id}
          className="border border-gray-300 rounded px-3 py-1 w-20"
          onChange={(e) => setTodo({ ...todo, id: e.target.value })} />
        <input value={todo.title}
          className="border border-gray-300 rounded px-3 py-1"
          onChange={(e) => setTodo({ ...todo, title: e.target.value })} />
      </div>
      <div className="flex items-center gap-3 mb-3">
        <a id="wd-update-todo-description"
          className="rounded bg-blue-600 px-3 py-1.5 text-white"
          href={`${API}/${todo.id}/description/${todo.description}`}>
          Update Description
        </a>
        <input id="wd-todo-description" value={todo.description}
          className="border border-gray-300 rounded px-3 py-1"
          onChange={(e) => setTodo({ ...todo, description: e.target.value })} />
      </div>
      <div className="flex items-center gap-3 mb-3">
        <a id="wd-update-todo-completed"
          className="rounded bg-blue-600 px-3 py-1.5 text-white"
          href={`${API}/${todo.id}/completed/${todo.completed}`}>
          Update Completed
        </a>
        <input id="wd-todo-completed" type="checkbox" checked={todo.completed}
          className="w-5 h-5"
          onChange={(e) => setTodo({ ...todo, completed: e.target.checked })} />
      </div>
      <hr className="mt-4 border-t-2 border-gray-600" />
    </div>
  );
}
