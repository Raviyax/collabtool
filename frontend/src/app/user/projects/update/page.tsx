"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ProjectForm from "@/components/projects/ProjectForm";

export default function ProjectDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();

  // Dummy single project
  const [project, setProject] = useState({
    id: params.id,
    name: "Project Alpha",
    description: "A sample project used for testing.",
  });

  const handleUpdate = (data: { name: string; description: string }) => {
    console.log("Updated project:", data);
    setProject({ ...project, ...data });
    alert("Project updated successfully!");
  };

  const handleDelete = () => {
    console.log("Deleted project:", project.id);
    alert("Project deleted!");
    router.push("/projects");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-xl bg-white shadow-xl rounded-xl p-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-blue-600">Update Project</h2>
          <button
            onClick={handleDelete}
            className="text-red-600 hover:text-red-800 font-semibold"
          >
            Delete
          </button>
        </div>

        <ProjectForm
          submitLabel="Update"
          onSubmit={handleUpdate}
          initialData={{ name: project.name, description: project.description }}
        />
      </div>
    </div>
  );
}
