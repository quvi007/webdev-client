"use client";
import { useState } from "react";

const SYMBOLS: Record<string, string> = {
  add: "+",
  subtract: "-",
  multiply: "×",
  divide: "÷",
};

export default function CalculatorNextWebApiClient() {
  const [a, setA] = useState("3");
  const [b, setB] = useState("5");
  const [operation, setOperation] = useState("add");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  const calculate = async (op: string) => {
    const params = new URLSearchParams({ a, b, operation: op });
    try {
      const response = await fetch(`/api/lab5/calculator?${params}`);
      const data = await response.json();
      if (!response.ok) {
        setResult("");
        setError(data.error ?? `HTTP ${response.status}`);
        return;
      }
      setError("");
      setResult(`${data.a} ${SYMBOLS[data.operation] ?? data.operation} ${data.b} = ${data.result}`);
    } catch (e) {
      setResult("");
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <div id="wd-calculator-next-web-api-client">
      <h3 className="text-2xl font-semibold my-4">Calculator (Next.js Web API)</h3>
      <div className="flex flex-wrap items-center gap-3 mb-3">
        <input id="wd-calculator-a" type="number" value={a}
          className="border border-gray-300 rounded px-3 py-1"
          onChange={(e) => setA(e.target.value)} />
        <select id="wd-calculator-operation" value={operation}
          className="border border-gray-300 rounded px-3 py-1"
          onChange={(e) => {
            setOperation(e.target.value);
            calculate(e.target.value);
          }}>
          <option value="add">Add</option>
          <option value="subtract">Subtract</option>
          <option value="multiply">Multiply</option>
          <option value="divide">Divide</option>
        </select>
        <input id="wd-calculator-b" type="number" value={b}
          className="border border-gray-300 rounded px-3 py-1"
          onChange={(e) => setB(e.target.value)} />
        <button id="wd-calculator-calculate" type="button"
          className="rounded bg-blue-600 px-4 py-1.5 text-white"
          onClick={() => calculate(operation)}>
          Calculate
        </button>
      </div>
      <input id="wd-calculator-result" readOnly value={result}
        placeholder="Result"
        className="block w-full max-w-md border border-gray-300 rounded px-3 py-1 bg-gray-100 mb-3" />
      {error && (
        <p id="wd-calculator-error" className="rounded bg-red-100 px-3 py-2 text-red-800 max-w-md">
          {error}
        </p>
      )}
      <hr className="mt-4 border-t-2 border-gray-600" />
    </div>
  );
}
