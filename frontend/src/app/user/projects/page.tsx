"use client";

import Link from "next/link";

export default function ProjectsPage() {
  const dummyProjects = [
    { id: "1", name: "Project Alpha", description: "First Project" },
    { id: "2", name: "Project Beta", description: "Second Project" },
  ];

  return (
    <div className="p-6 bg-gray-50 min-h-screen w-full">
      {/* Header with page title and New Project button */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-blue-600">PROJECTS</h1>
        <Link
          href="/projects/create"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
        >
          + New Project
        </Link>
      </div>

      {/* Projects grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {dummyProjects.map((project) => (
          <div
            key={project.id}
            className="bg-white p-6 rounded-2xl shadow-md hover:shadow-lg transition"
          >
            <Link href={`/projects/${project.id}`}>
              <h2 className="text-xl font-semibold text-blue-600">{project.name}</h2>
              <p className="text-gray-600 mt-2">{project.description}</p>
            </Link>

            {/* Update button per project */}
            <Link
              href={`/projects/${project.id}/edit`}
              className="mt-4 inline-block bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition"
            >
              ✎ Update Project
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
