"use client";

import Link from "next/link";
import UserLayout from "@/components/layout/UserLayout";

export default function ProjectsPage() {
    const dummyProjects = [
        { id: "1", name: "Project Alpha", description: "First Project" },
        { id: "2", name: "Project Beta", description: "Second Project" },
        { id: "3", name: "Project Gamma", description: "Third Project" },
    ];

    return (
        <UserLayout>
            <div className="min-h-screen w-full bg-gradient-to-br from-blue-50 via-white to-blue-100 p-8">
                {/* Header with page title and New Project button */}
                <div className="flex flex-col sm:flex-row justify-between items-center mb-10 space-y-4 sm:space-y-0">
                    <h1 className="text-4xl font-extrabold text-blue-700 tracking-tight">
                        Projects
                    </h1>
                    <Link
                        href="/user/projects/create"
                        className="bg-blue-600 text-white px-6 py-3 rounded-lg shadow hover:bg-blue-700 hover:shadow-md transition-all font-semibold"
                    >
                        + New Project
                    </Link>
                </div>

                {/* Projects grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                    {dummyProjects.map((project) => (
                        <div
                            key={project.id}
                            className="bg-white border border-blue-100 rounded-2xl p-6 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-200"
                        >
                            <Link href={`/user/projects/${project.id}`}>
                                <h2 className="text-2xl font-bold text-blue-700 mb-2 hover:underline">
                                    {project.name}
                                </h2>
                                <p className="text-gray-600 mb-4">{project.description}</p>
                            </Link>

                            <div className="flex justify-end">
                                <Link
                                    href={`/user/projects/${project.id}/edit`}
                                    className="bg-blue-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-600 transition"
                                >
                                    ✎ Update
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </UserLayout>
    );
}
