"use client";

import { useState } from "react";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;

export default function WorkingWithRemoteObjects() {
    const [assignment, setAssignment] = useState({
        id: 1, title: "NodeJS Assignment",
        description: "Create a NodeJS server with ExpressJS",
        due: "2021-10-10", completed: false, score: 0,
    });
    const [module, setModule] = useState({
        id: "M101", name: "Introduction to NodeJS",
        description: "Learn how to build servers with NodeJS and ExpressJS",
        course: "CS5610",
    });
    const ASSIGNMENT_API_URL = `${HTTP_SERVER}/lab5/assignment`;
    const MODULE_API_URL = `${HTTP_SERVER}/lab5/module`;
    return (
        <div id="wd-working-with-remote-objects">
            <h3 className="text-2xl font-semibold my-4">Working With Objects</h3>

            <h4 className="text-xl font-semibold mb-3">Retrieving Objects</h4>
            <div className="mb-3">
                <a id="wd-retrieve-assignments"
                    className="rounded bg-blue-600 px-3 py-1.5 text-white"
                    href={`${HTTP_SERVER}/lab5/assignment`}>
                    Get Assignment
                </a>
            </div>

            <h4 className="text-xl font-semibold mb-3">Retrieving Properties</h4>
            <div className="mb-3">
                <a id="wd-retrieve-assignment-title"
                    className="rounded bg-blue-600 px-3 py-1.5 text-white"
                    href={`${HTTP_SERVER}/lab5/assignment/title`}>
                    Get Title
                </a>
            </div>

            <h4 className="text-xl font-semibold mb-3">Modifying Properties</h4>
            <div className="flex items-center gap-3 mb-3">
                <a id="wd-update-assignment-title"
                    className="rounded bg-blue-600 px-3 py-1.5 text-white"
                    href={`${ASSIGNMENT_API_URL}/title/${assignment.title}`}>
                    Update Title
                </a>
                <input id="wd-assignment-title" value={assignment.title}
                    className="border border-gray-300 rounded px-3 py-1"
                    onChange={(e) => setAssignment({ ...assignment, title: e.target.value })} />
            </div>
            <div className="flex items-center gap-3 mb-3">
                <a id="wd-update-assignment-score"
                    className="rounded bg-blue-600 px-3 py-1.5 text-white"
                    href={`${ASSIGNMENT_API_URL}/score/${assignment.score}`}>
                    Update Score
                </a>
                <input id="wd-assignment-score" type="number" value={assignment.score}
                    className="border border-gray-300 rounded px-3 py-1"
                    onChange={(e) => setAssignment({ ...assignment, score: parseInt(e.target.value) || 0 })} />
            </div>
            <div className="flex items-center gap-3 mb-3">
                <a id="wd-update-assignment-completed"
                    className="rounded bg-blue-600 px-3 py-1.5 text-white"
                    href={`${ASSIGNMENT_API_URL}/completed/${assignment.completed}`}>
                    Update Completed
                </a>
                <input id="wd-assignment-completed" type="checkbox" checked={assignment.completed}
                    className="w-5 h-5"
                    onChange={(e) => setAssignment({ ...assignment, completed: e.target.checked })} />
            </div>

            <h4 className="text-xl font-semibold mb-3">Module (On Your Own)</h4>
            <div className="flex items-center gap-3 mb-3">
                <a id="wd-retrieve-module"
                    className="rounded bg-blue-600 px-3 py-1.5 text-white"
                    href={MODULE_API_URL}>
                    Get Module
                </a>
                <a id="wd-retrieve-module-name"
                    className="rounded bg-blue-600 px-3 py-1.5 text-white"
                    href={`${MODULE_API_URL}/name`}>
                    Get Module Name
                </a>
            </div>
            <div className="flex items-center gap-3 mb-3">
                <a id="wd-update-module-name"
                    className="rounded bg-blue-600 px-3 py-1.5 text-white"
                    href={`${MODULE_API_URL}/name/${module.name}`}>
                    Update Module Name
                </a>
                <input id="wd-module-name" value={module.name}
                    className="border border-gray-300 rounded px-3 py-1"
                    onChange={(e) => setModule({ ...module, name: e.target.value })} />
            </div>
            <div className="flex items-center gap-3 mb-3">
                <a id="wd-update-module-description"
                    className="rounded bg-blue-600 px-3 py-1.5 text-white"
                    href={`${MODULE_API_URL}/description/${module.description}`}>
                    Update Module Description
                </a>
                <input id="wd-module-description" value={module.description}
                    className="border border-gray-300 rounded px-3 py-1"
                    onChange={(e) => setModule({ ...module, description: e.target.value })} />
            </div>
            <hr className="mt-4 border-t-2 border-gray-600" />
        </div>
    );
}
