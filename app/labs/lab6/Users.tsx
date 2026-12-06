"use client";
import { useEffect, useState } from "react";
import { FaTrash } from "react-icons/fa";
import * as client from "./client";

const ROLES = [
  { label: "All Roles", value: "" },
  { label: "Students", value: "STUDENT" },
  { label: "Assistants", value: "TA" },
  { label: "Faculty", value: "FACULTY" },
  { label: "Administrators", value: "ADMIN" },
];

export default function Users() {
  const [users, setUsers] = useState<client.LabUser[]>([]);
  const [role, setRole] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const load = async (filters: { role?: string; name?: string }) => {
    try {
      setError("");
      setUsers(await client.findUsers(filters));
    } catch {
      setError("The request to /api/users failed. Is the server running?");
    }
  };

  useEffect(() => {
    let cancelled = false;
    client
      .findUsers({})
      .then((all) => !cancelled && setUsers(all))
      .catch(() => !cancelled && setError("The request to /api/users failed. Is the server running?"));
    return () => {
      cancelled = true;
    };
  }, []);

  const filterByRole = (value: string) => {
    setRole(value);
    setName("");
    load(value ? { role: value } : {});
  };
  const filterByName = (value: string) => {
    setName(value);
    setRole("");
    load(value ? { name: value } : {});
  };
  const addUser = async () => {
    const suffix = Date.now();
    try {
      const created = await client.createUser({
        username: `lab6_user_${suffix}`,
        password: "password",
        firstName: "New",
        lastName: `User ${suffix % 10000}`,
        email: `lab6_user_${suffix}@example.com`,
        role: "STUDENT",
      });
      setUsers([...users, created]);
    } catch {
      setError("Could not create a user.");
    }
  };
  const removeUser = async (user: client.LabUser) => {
    try {
      await client.deleteUser(user._id);
      setUsers(users.filter((u) => u._id !== user._id));
    } catch {
      setError("Could not delete the user.");
    }
  };

  return (
    <div id="wd-lab6-users">
      <h3 className="text-2xl font-semibold my-4">Users</h3>
      <div className="mb-3 flex max-w-2xl flex-wrap items-center gap-2">
        <button type="button" id="wd-lab6-add-user" onClick={addUser}
          className="rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white">
          + Users
        </button>
        <input id="wd-lab6-filter-by-name" placeholder="Search by name" value={name}
          onChange={(e) => filterByName(e.target.value)}
          className="rounded border border-neutral-300 px-2 py-1 text-sm" />
        {ROLES.map((r) => (
          <button key={r.label} type="button" onClick={() => filterByRole(r.value)}
            className={`rounded px-3 py-1.5 text-sm ${role === r.value && !name ? "bg-blue-600 text-white" : "bg-neutral-200"}`}>
            {r.label}
          </button>
        ))}
      </div>
      {error && <p className="mb-3 rounded bg-red-100 px-3 py-2 text-red-800">{error}</p>}
      <table id="wd-lab6-users-table" className="w-full max-w-2xl border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-neutral-300">
            <th className="p-2">Name</th>
            <th className="p-2">Role</th>
            <th className="p-2">Email</th>
            <th className="p-2"></th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user._id} className="odd:bg-neutral-50">
              <td className="p-2">{user.firstName} {user.lastName}</td>
              <td className="p-2">{user.role}</td>
              <td className="p-2">{user.email}</td>
              <td className="p-2 text-right">
                <FaTrash onClick={() => removeUser(user)}
                  className="inline cursor-pointer text-red-600" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <hr className="my-4" />
    </div>
  );
}
