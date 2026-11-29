"use client";
import { useEffect, useState } from "react";
import * as client from "./client";

export default function HttpClient() {
  const [welcomeOnClick, setWelcomeOnClick] = useState("");
  const [welcomeOnLoad, setWelcomeOnLoad] = useState("");
  const fetchWelcomeOnClick = async () => {
    const message = await client.fetchWelcomeMessage();
    setWelcomeOnClick(message);
  };
  const fetchWelcomeOnLoad = async () => {
    const welcome = await client.fetchWelcomeMessage();
    setWelcomeOnLoad(welcome);
  };
  useEffect(() => {
    fetchWelcomeOnLoad();
  }, []);
  return (
    <div id="wd-http-client">
      <h3 className="text-2xl font-semibold my-4">HTTP Client</h3>
      <h4 className="text-xl font-semibold mb-3">Requesting on Click</h4>
      <button type="button" onClick={fetchWelcomeOnClick}
        className="rounded bg-blue-600 px-3 py-1.5 text-white mb-3">
        Fetch Welcome
      </button>
      <p>Response from server: <b>{welcomeOnClick}</b></p>
      <h4 className="text-xl font-semibold my-3">Requesting on Load</h4>
      <p>
        Response from server: <b>{welcomeOnLoad}</b>
      </p>
      <hr className="mt-4 border-t-2 border-gray-600" />
    </div>
  );
}
