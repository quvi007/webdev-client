"use client";
import { useState } from "react";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;

export default function QueryParameters() {
  const [a, setA] = useState("34");
  const [b, setB] = useState("23");
  return (
    <div id="wd-query-parameters">
      <h3 className="text-2xl font-semibold my-4">Query Parameters</h3>
      <div className="flex gap-3 mb-3">
        <input id="wd-query-parameter-a" type="number" value={a}
          onChange={(e) => setA(e.target.value)}
          className="border border-gray-300 rounded px-3 py-1" />
        <input id="wd-query-parameter-b" type="number" value={b}
          onChange={(e) => setB(e.target.value)}
          className="border border-gray-300 rounded px-3 py-1" />
      </div>
      <div className="flex flex-wrap gap-3">
        <a id="wd-query-parameter-add"
          className="bg-blue-600 text-white underline rounded px-4 py-2"
          href={`${HTTP_SERVER}/lab5/calculator?operation=add&a=${a}&b=${b}`}>
          Add {a} + {b}
        </a>
        <a id="wd-query-parameter-subtract"
          className="bg-red-600 text-white underline rounded px-4 py-2"
          href={`${HTTP_SERVER}/lab5/calculator?operation=subtract&a=${a}&b=${b}`}>
          Subtract {a} - {b}
        </a>
        <a id="wd-query-parameter-multiply"
          className="bg-green-700 text-white underline rounded px-4 py-2"
          href={`${HTTP_SERVER}/lab5/calculator?operation=multiply&a=${a}&b=${b}`}>
          Multiply {a} &times; {b}
        </a>
        <a id="wd-query-parameter-divide"
          className="bg-orange-600 text-white underline rounded px-4 py-2"
          href={`${HTTP_SERVER}/lab5/calculator?operation=divide&a=${a}&b=${b}`}>
          Divide {a} &divide; {b}
        </a>
      </div>
      <hr className="mt-4 border-t-2 border-gray-600" />
    </div>
  );
}
