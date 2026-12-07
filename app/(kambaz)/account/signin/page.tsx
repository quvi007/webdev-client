"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as client from "../client";
import { useAccountContext } from "../AccountContext";

export default function Signin() {
  const [credentials, setCredentials] = useState({
    username: "",
    password: "",
  });
  const [error, setError] = useState<string | null>(null);
  const { setCurrentUser } = useAccountContext();
  const router = useRouter();

  const signin = async () => {
    if (!credentials.username.trim() || !credentials.password) {
      setError("Enter your username and password.");
      return;
    }
    try {
      const user = await client.signin(credentials);
      if (!user) return;
      setCurrentUser(user);
      router.push("/account/profile");
    } catch {
      // The server answers 401 for a wrong username or password. Don't say
      // which one was wrong: that would tell an attacker a username exists.
      setError("Invalid Credentials");
    }
  };

  // Typing again clears the old warning.
  const update = (field: "username" | "password", value: string) => {
    setCredentials({ ...credentials, [field]: value });
    setError(null);
  };

  return (
    // A <form> lets Enter submit; preventDefault stops the page reload.
    <form
      id="wd-signin-screen"
      className="max-w-sm"
      onSubmit={(e) => {
        e.preventDefault();
        signin();
      }}
    >
      <h1 className="mb-3 text-2xl font-semibold">Sign in</h1>
      <input
        placeholder="username"
        id="wd-username"
        className="mb-2 w-full rounded border border-neutral-300 px-3 py-2"
        value={credentials.username}
        onChange={(e) => update("username", e.target.value)}
      />
      <input
        placeholder="password"
        type="password"
        id="wd-password"
        className="mb-2 w-full rounded border border-neutral-300 px-3 py-2"
        value={credentials.password}
        onChange={(e) => update("password", e.target.value)}
      />
      {error && (
        <p id="wd-signin-error" role="alert" className="mb-2 text-sm text-red-600">
          {error}
        </p>
      )}
      <button
        type="submit"
        id="wd-signin-btn"
        className="mb-2 block w-full rounded bg-blue-600 px-3 py-2 text-center text-white"
      >
        Sign in
      </button>
      <Link href="/account/signup" id="wd-signup-link">
        Sign up
      </Link>
    </form>
  );
}
