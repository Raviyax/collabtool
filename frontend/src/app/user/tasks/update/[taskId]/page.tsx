"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getToken, logout } from "@/lib/auth";
import api from "@/lib/api";
import { Task } from "@/types";
import UserLayout from "@/components/layout/UserLayout";
import toast from "react-hot-toast";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Breadcrumb from "@/components/common/Breadcrumb";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import ErrorMessage from "@/components/common/ErrorMessage";

export default function UpdateTaskPage() {
  const { taskId } = useParams();
  const router = useRouter();
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(false);

  const getStatusCode = (status: string) => {
    switch (status) {
      case "Pending": return 0;
      case "InProgress": return 1;
      case "Completed": return 2;
      default: return 0;
    }
  };

  useEffect(() => {
    const fetchTask = async () => {
      if (!taskId) return;
      setLoading(true);
      try {
        const token = getToken();
        if (!token) return logout();

        const res = await api.get<Task>(`/taskservice/tasks/${taskId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setTask(res.data);
      } catch {
        toast.error("Failed to load task details");
      } finally {
        setLoading(false);
      }
    };
    fetchTask();
  }, [taskId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    if (!task) return;
    const { name, value } = e.target;
    setTask((prev) => (prev ? { ...prev, [name]: value } : prev));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!task) return;

    try {
      const token = getToken();
      if (!token) return logout();

      const payload = {
        taskId: task.taskId,
        title: task.title,
        description: task.description,
        assignee: task.assignee,
        status: getStatusCode(task.status),
        projectId: task.projectId || "",
      };

      await api.put(`/taskservice/tasks/${task.taskId}`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      toast.success("Task updated successfully!");
      router.push("/user/tasks");
    } catch {
      toast.error("Failed to update task");
    }
  };

  if (loading) {
    return (
      <UserLayout>
        <LoadingSpinner message="Loading task details..." />
      </UserLayout>
    );
  }

  if (!task) {
    return (
      <UserLayout>
        <div className="flex items-center justify-center p-8">
          <ErrorMessage message="Task not found" />
        </div>
      </UserLayout>
    );
  }

  return (
    <UserLayout>
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <Breadcrumb items={[
            { label: "Tasks", href: "/user/tasks" },
            { label: "Update Task" }
          ]} />

          <Card className="p-6 mb-6">
            <h1 className="text-2xl font-semibold text-gray-900 mb-2">Update Task</h1>
            <p className="text-gray-600">Modify task details and status</p>
          </Card>

          <Card className="p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Title"
                name="title"
                value={task.title}
                onChange={handleChange}
                required
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  name="description"
                  value={task.description}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  rows={4}
                  required
                />
              </div>

              <Input
                label="Assignee"
                name="assignee"
                value={task.assignee}
                onChange={handleChange}
                required
              />

              <Select
                label="Status"
                name="status"
                value={task.status}
                onChange={handleChange}
                options={[
                  { value: "Pending", label: "To Do" },
                  { value: "InProgress", label: "In Progress" },
                  { value: "Completed", label: "Done" }
                ]}
              />

              <div className="flex gap-2 pt-4">
                <Button type="submit">Save Changes</Button>
                <Button type="button" variant="secondary" onClick={() => router.push("/user/tasks")}>
                  Cancel
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </UserLayout>
  );
}
