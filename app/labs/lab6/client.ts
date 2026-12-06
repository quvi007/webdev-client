import axios from "axios";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const LAB6_API = `${HTTP_SERVER}/lab6`;
const TODOS_API = `${LAB6_API}/todos`;
const USERS_API = `${HTTP_SERVER}/api/users`;

export type ConnectionStatus = {
  mongo: boolean;
  database: string;
  state?: string;
  note?: string;
};

export type Todo = {
  _id: string;
  title: string;
  description?: string;
  completed: boolean;
};

export type LabUser = {
  _id: string;
  username: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  role?: string;
};

export const fetchStatus = async () => {
  const { data } = await axios.get(`${LAB6_API}/status`);
  return data as ConnectionStatus;
};

export const findAllTodos = async () => {
  const { data } = await axios.get(TODOS_API);
  return data as Todo[];
};
export const findCompletedTodos = async () => {
  const { data } = await axios.get(TODOS_API, { params: { completed: true } });
  return data as Todo[];
};
export const createTodo = async (todo: Omit<Todo, "_id">) => {
  const { data } = await axios.post(TODOS_API, todo);
  return data as Todo;
};
export const updateTodo = async (todo: Todo) => {
  const { data } = await axios.put(`${TODOS_API}/${todo._id}`, todo);
  return data as Todo;
};
export const deleteTodo = async (todoId: string) => {
  const { data } = await axios.delete(`${TODOS_API}/${todoId}`);
  return data;
};

export const findUsers = async (filters: { role?: string; name?: string }) => {
  const { data } = await axios.get(USERS_API, { params: filters });
  return data as LabUser[];
};
export const createUser = async (user: Omit<LabUser, "_id"> & { password: string }) => {
  const { data } = await axios.post(USERS_API, user);
  return data as LabUser;
};
export const deleteUser = async (userId: string) => {
  const { data } = await axios.delete(`${USERS_API}/${userId}`);
  return data;
};
