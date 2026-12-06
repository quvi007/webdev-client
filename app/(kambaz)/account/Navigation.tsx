"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAccountContext } from "./AccountContext";

export default function AccountNavigation() {
  const { currentUser } = useAccountContext();
  const pathname = usePathname() ?? "";
  return (
    <div id="wd-account-navigation" className="wd list-group rounded-none text-lg">
      {!currentUser && (
        <Link
          href="/account/signin"
          id="wd-account-signin-link"
          className={
            pathname === "/account/signin"
              ? "list-group-item active border-0"
              : "list-group-item border-0 text-red-600"
          }
        >
          Signin
        </Link>
      )}
      {!currentUser && (
        <Link
          href="/account/signup"
          id="wd-account-signup-link"
          className={
            pathname === "/account/signup"
              ? "list-group-item active border-0"
              : "list-group-item border-0 text-red-600"
          }
        >
          Signup
        </Link>
      )}
      {currentUser && (
        <Link
          href="/account/profile"
          id="wd-account-profile-link"
          className={
            pathname === "/account/profile"
              ? "list-group-item active border-0"
              : "list-group-item border-0 text-red-600"
          }
        >
          Profile
        </Link>
      )}
      {currentUser && currentUser.role === "ADMIN" && (
        <>
          <Link
            href="/account/users"
            className={pathname.endsWith("users") ? "font-semibold text-black" : "text-red-600"}
          >
            Users
          </Link>
          <br />
        </>
      )}
    </div>
  );
}
