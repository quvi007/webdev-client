"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAccountContext, type User } from "../AccountContext";
import * as client from "../client";

const ROLE_LABELS: Record<string, string> = {
  FACULTY: "Faculty",
  STUDENT: "Student",
  ADMIN: "Admin",
  TA: "TA",
  USER: "User",
};

export default function Profile() {
  const { currentUser, setCurrentUser } = useAccountContext();
  const router = useRouter();
  // The form edits a copy of the signed-in user. Session has already loaded
  // the user before this page renders, so the copy can start from it.
  const [profile, setProfile] = useState<User | null>(currentUser);

  useEffect(() => {
    if (!currentUser) router.push("/account/signin");
  }, [currentUser, router]);

  const updateProfile = async () => {
    if (!profile) return;
    const user = await client.updateUser(profile);
    setCurrentUser(user);
  };

  const signout = async () => {
    // End the session on the server too; otherwise the session cookie is
    // still valid and a page refresh signs the user straight back in.
    await client.signout();
    setCurrentUser(null);
    router.push("/account/signin");
  };

  if (!profile) return null;
  return (
    <div id="wd-profile-screen" className="max-w-sm">
      <h1 className="mb-3 text-2xl font-semibold">Profile</h1>
      <input
        id="wd-username"
        placeholder="username"
        className="mb-2 w-full rounded border border-neutral-300 px-3 py-2"
        value={profile.username ?? ""}
        onChange={(e) => setProfile({ ...profile, username: e.target.value })}
      />
      <input
        id="wd-password"
        placeholder="password"
        type="password"
        className="mb-2 w-full rounded border border-neutral-300 px-3 py-2"
        value={profile.password ?? ""}
        onChange={(e) => setProfile({ ...profile, password: e.target.value })}
      />
      <input
        id="wd-firstname"
        placeholder="First Name"
        className="mb-2 w-full rounded border border-neutral-300 px-3 py-2"
        value={profile.firstName ?? ""}
        onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
      />
      <input
        id="wd-lastname"
        placeholder="Last Name"
        className="mb-2 w-full rounded border border-neutral-300 px-3 py-2"
        value={profile.lastName ?? ""}
        onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
      />
      <input
        id="wd-email"
        placeholder="email"
        type="email"
        className="mb-2 w-full rounded border border-neutral-300 px-3 py-2"
        value={profile.email ?? ""}
        onChange={(e) => setProfile({ ...profile, email: e.target.value })}
      />
      {/* Role is chosen at sign up and can't be changed here. */}
      <div
        id="wd-role"
        className="mb-2 w-full rounded border border-neutral-200 bg-neutral-100 px-3 py-2 text-neutral-600"
        title="Your role is set when you sign up"
      >
        Role: {ROLE_LABELS[profile.role] ?? profile.role}
      </div>
      <button
        type="button"
        onClick={updateProfile}
        id="wd-update-profile-btn"
        className="mb-2 block w-full rounded bg-blue-600 px-3 py-2 text-center text-white"
      >
        Update
      </button>
      <button
        type="button"
        onClick={signout}
        id="wd-signout-btn"
        className="block w-full rounded bg-red-600 px-3 py-2 text-center text-white"
      >
        Sign out
      </button>
    </div>
  );
}