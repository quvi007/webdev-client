"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import * as client from "../../../client";
import PeopleTable from "../Table";
import type { User } from "../../../../account/users/page";

export default function PeopleTablePage() {
  const params = useParams<{ cid: string }>();
  const cid = params.cid ?? "RS101";
  const [users, setUsers] = useState<User[]>([]);

  const fetchUsers = async () => {
    const enrolled = await client.findUsersForCourse(cid);
    setUsers(enrolled);
  };

  useEffect(() => {
    let ignore = false;
    client.findUsersForCourse(cid).then((enrolled) => {
      if (!ignore) setUsers(enrolled);
    });
    return () => {
      ignore = true;
    };
  }, [cid]);

  return (
    <PeopleTable users={users} fetchUsers={() => void fetchUsers()} />
  );
}
