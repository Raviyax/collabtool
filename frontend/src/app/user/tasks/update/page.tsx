"use client";

import { use, useState } from "react";
import { useRouter } from "next/navigation";
import TaskForm from "@/components/tasks/TaskForm";

export default function TaskDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [task, setTask] = useState({
    id,
    title: "Design UI",
    description: "Create the layout for the dashboard page.",
    assignee: "John Doe",
  });

  const handleUpdate = (data: { title: string; description: string; assignee: string }) => {
    console.log("Updated task:", data);
    setTask({ ...task, ...data });
    alert("Task updated successfully!");
  };

  const handleDelete = () => {
    console.log("Deleted task:", id);
    alert("Task deleted!");
    router.push("/tasks");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-xl bg-white shadow-xl rounded-xl p-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-blue-600">Update Task</h2>
          <button
            onClick={handleDelete}
            className="text-red-600 hover:text-red-800 font-semibold"
          >
            Delete
          </button>
        </div>

        <TaskForm
          submitLabel="Update"
          onSubmit={handleUpdate}
          initialData={{
            title: task.title,
            description: task.description,
            assignee: task.assignee,
          }}
        />
      </div>
    </div>
  );
}
