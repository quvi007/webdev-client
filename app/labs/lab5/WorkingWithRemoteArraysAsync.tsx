"use client";
import { useEffect, useState } from "react";
import { FaPencilAlt, FaPlusCircle, FaTrash } from "react-icons/fa";
import { TiDelete } from "react-icons/ti";
import * as client from "./client";

export default function WorkingWithRemoteArraysAsynchronously() {
  const [todos, setTodos] = useState<any[]>([]);
  const [errorMessage, setErrorMessage] = useState(null);
  const fetchTodos = async () => {
    setTodos(await client.fetchTodos());
  };
  const removeTodo = async (todo: any) => {
    setTodos(await client.removeTodo(todo));
  };
  const createNewTodo = async () => {
    setTodos(await client.createNewTodo());
  };
  const postNewTodo = async () => {
    const newTodo = await client.postNewTodo({
      title: "New Posted Todo",
      completed: false,
    });
    setTodos([...todos, newTodo]);
  };
  const deleteTodo = async (todo: any) => {
    try {
      await client.deleteTodo(todo);
      setTodos(todos.filter((t) => t.id !== todo.id));
    } catch (error: any) {
      setErrorMessage(error.response.data.message);
    }
  };
  const editTodo = (todo: any) => {
    setTodos(todos.map((t) => (t.id === todo.id ? { ...todo, editing: true } : t)));
  };
  const updateTodo = async (todo: any) => {
    await client.updateTodo(todo);
    setTodos(todos.map((t) => (t.id === todo.id ? todo : t)));
  };
  useEffect(() => { fetchTodos(); }, []);
  return (
    <div id="wd-asynchronous-arrays">
      <h3 className="text-2xl font-semibold my-4">Working with Arrays Asynchronously</h3>
      {errorMessage && (
        <p id="wd-todo-error-message" className="rounded bg-red-100 px-3 py-2 text-red-800 mb-3">
          {errorMessage}
        </p>
      )}
      <h4 className="text-xl font-semibold mb-3 flex items-center gap-2 max-w-xl">
        Todos
        <span className="ml-auto flex items-center gap-2">
          <FaPlusCircle onClick={createNewTodo} id="wd-create-todo"
            className="cursor-pointer text-green-600" />
          <FaPlusCircle onClick={postNewTodo} id="wd-post-todo"
            className="cursor-pointer text-blue-600" />
        </span>
      </h4>
      <ul className="max-w-xl border border-gray-300 rounded divide-y divide-gray-300">
        {todos.map((todo) => (
          <li key={todo.id} className="flex items-center gap-3 px-3 py-2">
            <input type="checkbox" checked={todo.completed}
              className="w-4 h-4"
              onChange={(e) => updateTodo({ ...todo, completed: e.target.checked })} />
            {!todo.editing ? (
              <span className={todo.completed ? "line-through" : ""}>{todo.title}</span>
            ) : (
              <input defaultValue={todo.title}
                className="border border-gray-300 rounded px-2 py-0.5"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    updateTodo({ ...todo, editing: false });
                  }
                }}
                onChange={(e) => updateTodo({ ...todo, title: e.target.value })} />
            )}
            <span className="ml-auto flex items-center gap-3">
              <FaPencilAlt onClick={() => editTodo(todo)} className="cursor-pointer text-blue-600" />
              <TiDelete onClick={() => deleteTodo(todo)} id="wd-delete-todo"
                className="cursor-pointer text-2xl text-red-600" />
              <FaTrash onClick={() => removeTodo(todo)} id="wd-remove-todo"
                className="cursor-pointer text-red-600" />
            </span>
          </li>
        ))}
      </ul>
      <hr className="mt-4 border-t-2 border-gray-600" />
    </div>
  );
}
