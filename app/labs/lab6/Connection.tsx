"use client";
import { useState } from "react";
import * as client from "./client";

export default function Connection() {
  const [status, setStatus] = useState<client.ConnectionStatus | null>(null);
  const [error, setError] = useState("");

  const readStatus = async () => {
    try {
      setError("");
      setStatus(await client.fetchStatus());
    } catch {
      setStatus(null);
      setError("Could not reach the server's /lab6/status route.");
    }
  };

  return (
    <div id="wd-lab6-connection">
      <h3 className="text-2xl font-semibold my-4">MongoDB connection</h3>
      <p className="mb-3 max-w-xl">
        Set <code>DATABASE_CONNECTION_STRING</code> on the Express server. This demo checks
        the server&apos;s database connection status.
      </p>
      <button
        type="button"
        id="wd-lab6-read-status"
        className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
        onClick={readStatus}
      >
        Read connection status
      </button>
      <pre id="wd-lab6-status" className="mt-3 max-w-xl rounded bg-neutral-100 p-3 text-sm">
        {error || (status ? JSON.stringify(status, null, 2) : "Click to read the connection status.")}
      </pre>
      {status && (
        <p className={status.mongo ? "text-green-700" : "text-red-700"}>
          {status.mongo
            ? `Connected to the "${status.database}" database.`
            : status.note ?? "Not connected to MongoDB."}
        </p>
      )}
      <hr className="my-4" />
    </div>
  );
}
