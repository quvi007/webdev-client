"use client";

import { useEffect, useState } from "react";
import { FaCheck, FaUserCircle } from "react-icons/fa";
import { FaPencil } from "react-icons/fa6";
import { IoCloseSharp } from "react-icons/io5";
import * as client from "../../../account/client";
import type { User } from "../../../account/users/page";
import { useAccountContext } from "../../../account/AccountContext";

export default function PeopleDetails({
  uid,
  onClose,
}: {
  uid: string | null;
  onClose: () => void;
}) {
  const [user, setUser] = useState<Partial<User>>({});
  const [name, setName] = useState("");
  const [editing, setEditing] = useState(false);
  // Same rule as the server: only faculty and admins manage other people.
  const { currentUser } = useAccountContext();
  const canManage = currentUser?.role === "FACULTY" || currentUser?.role === "ADMIN";

  useEffect(() => {
    if (!uid) return;
    let ignore = false;
    client.findUserById(uid).then((next) => {
      if (ignore) return;
      setUser(next ?? {});
      setName(`${next?.firstName ?? ""} ${next?.lastName ?? ""}`.trim());
    });
    return () => {
      ignore = true;
    };
  }, [uid]);
  if (!uid) return null;

  const saveUser = async () => {
    const [firstName, lastName] = name.split(" ");
    const updatedUser = { ...user, firstName, lastName };
    await client.updateUser(updatedUser);
    setUser(updatedUser);
    setEditing(false);
    onClose();
  };

  const deleteUser = async (uid: string) => {
    await client.deleteUser(uid);
    onClose();
  };

  return (
    <div className="wd-people-details fixed top-0 end-0 bottom-0 z-20 w-full max-w-sm bg-white p-4 shadow">
      <button onClick={onClose} type="button" className="wd-close-details absolute end-2 top-2">
        <IoCloseSharp className="text-3xl" />
      </button>
      <div className="mt-2 text-center">
        <FaUserCircle className="me-2 text-4xl text-neutral-500" />
      </div>
      <hr />
      <div className="text-lg text-red-700">
        {canManage && !editing && (
          <FaPencil onClick={() => setEditing(true)} className="wd-edit float-end mt-2 cursor-pointer text-base" />
        )}
        {editing && (
          <FaCheck onClick={() => void saveUser()} className="wd-save float-end me-2 mt-2 cursor-pointer text-base" />
        )}
        {!editing && (
          <div onClick={() => canManage && setEditing(true)} className="wd-name">
            {user.firstName} {user.lastName}
          </div>
        )}
        {editing && (
          <input onChange={(e) => setName(e.target.value)} defaultValue={`${user.firstName ?? ""} ${user.lastName ?? ""}`} className="wd-edit-name w-1/2 rounded border border-neutral-300 px-2 py-1"
            onKeyDown={(e) => {
              if (e.key === "Enter") void saveUser();
            }}
          />
        )}
      </div>
      <b>Email:</b>{" "}
      {!editing && <span className="wd-email">{user.email}</span>}
      {editing && (
        <input type="email" value={user.email ?? ""} onChange={(e) => setUser({ ...user, email: e.target.value })} className="wd-edit-email mb-1 w-1/2 rounded border border-neutral-300 px-2 py-1" />
      )}
      <br />
      <b>Roles:</b>{" "}
      {!editing && <span className="wd-roles">{user.role}</span>}
      {editing && (
        <select value={user.role ?? ""} onChange={(e) => setUser({ ...user, role: e.target.value })} className="wd-edit-role mb-1 w-1/2 rounded border border-neutral-300 px-2 py-1">
          <option value="STUDENT">STUDENT</option>
          <option value="TA">TA</option>
          <option value="FACULTY">FACULTY</option>
          <option value="ADMIN">ADMIN</option>
        </select>
      )}
      <br />
      <b>Login ID:</b> <span className="wd-login-id">{user.loginId}</span>
      <br />
      <b>Section:</b> <span className="wd-section">{user.section}</span>
      <br />
      <b>Total Activity:</b> <span className="wd-total-activity">{user.totalActivity}</span>
      <hr />
      {canManage && (
        <button onClick={() => deleteUser(uid)} type="button" className="wd-delete float-end rounded bg-red-600 px-3 py-1 text-sm text-white">
          Delete
        </button>
      )}
      <button onClick={onClose} type="button" className="wd-cancel float-end me-2 rounded bg-neutral-200 px-3 py-1 text-sm">
        Cancel
      </button>
    </div>
  );
}
