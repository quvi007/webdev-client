"use client";

import { useEffect, useState } from "react";
import { FaPlus } from "react-icons/fa";
import PeopleTable from "../../courses/[cid]/people/Table";
import * as client from "../client";

export type User = {
  _id: string;
  firstName: string;
  lastName: string;
  username: string;
  email?: string;
  role: string;
  loginId?: string;
  section?: string;
  lastActivity?: string;
  totalActivity?: string;
};

export default function Users() {
  const [users, setUsers] = useState<User[]>([]);
  const [role, setRole] = useState("");
  const [name, setName] = useState("");

  const fetchUsers = async () => {
    setUsers((await client.findAllUsers()) as User[]);
  };

  useEffect(() => {
    let ignore = false;
    client.findAllUsers().then((all) => {
      if (!ignore) setUsers(all as User[]);
    });
    return () => {
      ignore = true;
    };
  }, []);

  const filterUsersByRole = async (role: string) => {
    setRole(role);
    if (role) {
      const users = await client.findUsersByRole(role);
      setUsers(users);
    } else {
      fetchUsers();
    }
  };

  const filterUsersByName = async (name: string) => {
    setName(name);
    if (name) {
      const users = await client.findUsersByPartialName(name);
      setUsers(users);
    } else {
      fetchUsers();
    }
  };

  const createUser = async () => {
    const user = await client.createUser({
      firstName: "New",
      lastName: `User ${users.length + 1}`,
      username: `newuser${Date.now()}`,
      password: "password123",
      section: "S101",
      role: "STUDENT",
    });
    setUsers([...users, user]);
  };

  return (
    <div id="wd-account-users">
      <button onClick={() => void createUser()} type="button" className="wd-add-people float-end rounded bg-red-600 px-3 py-1.5 text-sm text-white">
        <FaPlus className="me-2 inline" />
        Users
      </button>
      <h3>Users</h3>
      <input onChange={(e) => filterUsersByName(e.target.value)} value={name} placeholder="Search people" className="wd-filter-by-name me-2 mb-2 w-1/4 rounded border border-neutral-300 px-2 py-1" />
      <select value={role} onChange={(e) => filterUsersByRole(e.target.value)} className="wd-select-role mb-2 w-1/4 rounded border border-neutral-300 px-2 py-1">
        <option value="">All Roles</option>
        <option value="STUDENT">Students</option>
        <option value="TA">Assistants</option>
        <option value="FACULTY">Faculty</option>
        <option value="ADMIN">Administrators</option>
      </select>
      <PeopleTable users={users} fetchUsers={() => void fetchUsers()} />
    </div>
  );
}
