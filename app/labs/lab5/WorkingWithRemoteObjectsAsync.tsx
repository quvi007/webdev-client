"use client";
import { useEffect, useState } from "react";
import * as client from "./client";

export default function WorkingWithRemoteObjectsAsynchronously() {
  const [assignment, setAssignment] = useState<any>({});
  const fetchAssignment = async () => {
    setAssignment(await client.fetchAssignment());
  };
  const updateTitle = async () => {
    setAssignment(await client.updateTitle(assignment.title));
  };
  useEffect(() => { fetchAssignment(); }, []);
  return (
    <div id="wd-working-with-remote-objects-async">
      <h3 className="text-2xl font-semibold my-4">Working with Objects Asynchronously</h3>
      <h4 className="text-xl font-semibold mb-3">Assignment</h4>
      <input id="wd-assignment-title-async" value={assignment.title ?? ""}
        className="block w-full max-w-3xl border border-gray-300 rounded px-3 py-1 mb-3"
        onChange={(e) => setAssignment({ ...assignment, title: e.target.value })} />
      <textarea id="wd-assignment-description-async" value={assignment.description ?? ""}
        rows={4}
        className="block w-full max-w-3xl border border-gray-300 rounded px-3 py-1 mb-3"
        onChange={(e) => setAssignment({ ...assignment, description: e.target.value })} />
      <input id="wd-assignment-due-async" type="date" value={assignment.due ?? ""}
        className="block border border-gray-300 rounded px-3 py-1 mb-3"
        onChange={(e) => setAssignment({ ...assignment, due: e.target.value })} />
      <div className="flex items-center gap-3 mb-3 ml-2">
        <input id="wd-assignment-completed-async" type="checkbox"
          checked={assignment.completed ?? false}
          className="w-5 h-5"
          onChange={(e) => setAssignment({ ...assignment, completed: e.target.checked })} />
        <label htmlFor="wd-assignment-completed-async" className="text-lg">Completed</label>
      </div>
      <button type="button" id="wd-update-assignment-title-async" onClick={updateTitle}
        className="rounded bg-blue-600 px-4 py-2 text-white mb-3">
        Update Title
      </button>
      <pre>{JSON.stringify(assignment, null, 2)}</pre>
      <hr className="mt-4 border-t-2 border-gray-600" />
    </div>
  );
}
