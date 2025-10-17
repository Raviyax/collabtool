"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import ProjectForm from "@/components/projects/ProjectForm";

export default function CreateProjectPage() {
  const router = useRouter();

  const handleCreate = (data: { name: string; description: string }) => {
    console.log("Create project:", data);
    router.push("/projects");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-300 px-4">
      <div className="w-full max-w-xl bg-white shadow-xl rounded-xl p-8">
        <h2 className="text-3xl font-bold mb-6 text-center text-blue-600">
          Create a New Project
        </h2>
        <ProjectForm submitLabel="Create" onSubmit={handleCreate} />
      </div>
    </div>
  );
}
