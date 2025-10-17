"use client";

import { useRouter } from "next/navigation";
import TaskForm from "@/components/tasks/TaskForm";

export default function CreateTaskPage() {
  const router = useRouter();

  const handleCreate = (data: { title: string; description: string; assignee: string }) => {
    console.log("Created Task:", data);
    router.push("/tasks");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-300 px-4">
      <div className="w-full max-w-xl bg-white shadow-xl rounded-xl p-8">
        <h2 className="text-3xl font-bold mb-6 text-center text-blue-600">Create a New Task</h2>
        <TaskForm submitLabel="Create" onSubmit={handleCreate} />
      </div>
    </div>
  );
}