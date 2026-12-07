"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { isAxiosError } from "axios";
import { useAccountContext } from "../AccountContext";
import * as client from "../client";

export default function Signup() {
  const [user, setUser] = useState<{
    username: string;
    password: string;
    role: client.SignupRole;
  }>({ username: "", password: "", role: "STUDENT" });
  const [error, setError] = useState<string | null>(null);
  const { setCurrentUser } = useAccountContext();
  const router = useRouter();

  const signup = async () => {
    if (!user.username.trim() || !user.password) {
      setError("Enter a username and password.");
      return;
    }
    try {
      const current = await client.signup(user);
      setCurrentUser(current);
      router.push("/account/profile");
    } catch (e) {
      // 409 Conflict = someone already has this username.
      setError(
        isAxiosError(e) && e.response?.status === 409
          ? "Username is not available"
          : "Sign up failed. Please try again.",
      );
    }
  };

  // Changing a field clears the old warning.
  const update = (changes: Partial<typeof user>) => {
    setUser({ ...user, ...changes });
    setError(null);
  };

  return (
    <form
      id="wd-signup-screen"
      className="max-w-sm"
      onSubmit={(e) => {
        e.preventDefault();
        signup();
      }}
    >
      <h1 className="mb-3 text-2xl font-semibold">Sign up</h1>
      <input
        id="wd-username"
        className="mb-2 w-full rounded border border-neutral-300 px-3 py-2"
        placeholder="username"
        value={user.username}
        onChange={(e) => update({ username: e.target.value })}
      />
      <input
        id="wd-password"
        className="mb-2 w-full rounded border border-neutral-300 px-3 py-2"
        placeholder="password"
        type="password"
        value={user.password}
        onChange={(e) => update({ password: e.target.value })}
      />
      <label htmlFor="wd-role" className="mb-1 block text-sm text-neutral-600">
        I am a
      </label>
      <select
        id="wd-role"
        className="mb-2 w-full rounded border border-neutral-300 bg-white px-3 py-2"
        value={user.role}
        onChange={(e) => update({ role: e.target.value as client.SignupRole })}
      >
        <option value="STUDENT">Student</option>
        <option value="FACULTY">Faculty</option>
      </select>
      {error && (
        <p id="wd-signup-error" role="alert" className="mb-2 text-sm text-red-600">
          {error}
        </p>
      )}
      <button
        type="submit"
        id="wd-signup-btn"
        className="mb-2 block w-full rounded bg-blue-600 px-3 py-2 text-center text-white"
      >
        Sign up
      </button>
      <Link href="/account/signin" id="wd-signin-link">
        Sign in
      </Link>
    </form>
  );
}
