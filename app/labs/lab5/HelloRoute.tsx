"use client";
import { useEffect, useState } from "react";
import * as client from "./client";

export default function HelloRoute() {
  const [hello, setHello] = useState<{ message?: string }>({});
  useEffect(() => {
    client.fetchHello().then(setHello);
  }, []);
  return (
    <div id="wd-hello-route">
      <h4 className="text-xl font-semibold my-4">
        <code>GET /api/lab5/hello</code> (Next.js Route Handler)
      </h4>
      <pre>{JSON.stringify(hello, null, 2)}</pre>
      <hr className="mt-4 border-t-2 border-gray-600" />
    </div>
  );
}
