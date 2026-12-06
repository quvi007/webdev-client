import "@/app/labs/lab2/tailwind/utilities.css";
import Connection from "./Connection";
import Todos from "./Todos";
import Users from "./Users";

export default function Lab6() {
  return (
    <div id="wd-lab6">
      <h2>Lab 6</h2>
      <p className="mb-3 max-w-xl">
        Programming MongoDB with Mongoose. These demos call the Express server at{" "}
        <code>{process.env.NEXT_PUBLIC_HTTP_SERVER}</code>.
      </p>
      <Connection />
      <Todos />
      <Users />
    </div>
  );
}
