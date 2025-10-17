"use client";

import Link from "next/link";

export default function TasksPage() {
    const tasks = [
        { id: "1", title: "Setup Project Repo", description: "Initialize GitHub Repository" },
        { id: "2", title: "Design Database Schema", description: "Draft ER Diagram" },

    ];

    return (
        <div className="p-6 bg-gray-50 min-h-screen w-full">
            {/* Header with page title and New Task button */}
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-blue-600">TASKS</h1>
                <Link
                    href="/tasks/create"
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
                >
                    + New Task
                </Link>
            </div>

            {/* Tasks grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {tasks.map((task) => (
                    <div
                        key={task.id}
                        className="bg-white p-6 rounded-2xl shadow-md hover:shadow-lg transition"
                    >
                        <Link href={`/tasks/${task.id}`}>
                            <h2 className="text-xl font-semibold text-blue-600">{task.title}</h2>
                            <p className="text-gray-600 mt-2">{task.description}</p>
                        </Link>
                        {/* Update button per task */}
                        <Link
                            href={`/tasks/${task.id}/edit`}
                            className="mt-4 inline-block bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition"
                        >
                            ✎ Update Task
                        </Link>
                    </div>
                ))}
            </div>
        </div>
    );
}