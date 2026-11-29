"use client";
import { useState } from "react";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;

export default function PathParameters() {
  const [a, setA] = useState("34");
  const [b, setB] = useState("23");
  return (
    <div id="wd-path-parameters">
      <h3 className="text-2xl font-semibold my-4">Path Parameters</h3>
      <div className="flex gap-3 mb-3">
        <input id="wd-path-parameter-a" type="number" value={a}
          onChange={(e) => setA(e.target.value)}
          className="border border-gray-300 rounded px-3 py-1" />
        <input id="wd-path-parameter-b" type="number" value={b}
          onChange={(e) => setB(e.target.value)}
          className="border border-gray-300 rounded px-3 py-1" />
      </div>
      <div className="flex flex-wrap gap-3">
        <a id="wd-path-parameter-add"
          className="bg-blue-600 text-white underline rounded px-4 py-2"
          href={`${HTTP_SERVER}/lab5/add/${a}/${b}`}>
          Add {a} + {b}
        </a>
        <a id="wd-path-parameter-subtract"
          className="bg-red-600 text-white underline rounded px-4 py-2"
          href={`${HTTP_SERVER}/lab5/subtract/${a}/${b}`}>
          Subtract {a} - {b}
        </a>
        <a id="wd-path-parameter-multiply"
          className="bg-green-700 text-white underline rounded px-4 py-2"
          href={`${HTTP_SERVER}/lab5/multiply/${a}/${b}`}>
          Multiply {a} &times; {b}
        </a>
        <a id="wd-path-parameter-divide"
          className="bg-orange-600 text-white underline rounded px-4 py-2"
          href={`${HTTP_SERVER}/lab5/divide/${a}/${b}`}>
          Divide {a} &divide; {b}
        </a>
      </div>
      <hr className="mt-4 border-t-2 border-gray-600" />
    </div>
  );
}
