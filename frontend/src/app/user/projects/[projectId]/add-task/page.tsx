"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import UserLayout from "@/components/layout/UserLayout";
import { useTasks } from "@/hooks/useTasks";
import api from "@/lib/api";
import { getToken } from "@/lib/auth";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Breadcrumb from "@/components/common/Breadcrumb";
import LoadingSpinner from "@/components/common/LoadingSpinner";

interface Member {
  userId: string;
  username: string;
  email: string;
}

export default function AddTaskPage() {
  const { projectId } = useParams();
  const router = useRouter();
  const { createTask, loading } = useTasks();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assignee, setAssignee] = useState("");
  const [members, setMembers] = useState<Member[]>([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    const loadMembers = async () => {
      try {
        const stored = localStorage.getItem("projectMembers");
        if (!stored) {
          toast.error("No project members found");
          setFetching(false);
          return;
        }

        const allUserIds: string[] = JSON.parse(stored);
        if (!Array.isArray(allUserIds) || allUserIds.length === 0) {
          toast.error("Project members list is empty");
          setFetching(false);
          return;
        }

        const token = getToken();
        const response = await api.post<Member[]>(
          "/profile/by-ids",
          allUserIds,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        setMembers(response.data);
      } catch {
        toast.error("Failed to load project members");
      } finally {
        setFetching(false);
      }
    };

    loadMembers();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return toast.error("Title is required");
    if (!assignee) return toast.error("Please select an assignee");

    const projectIdStr = Array.isArray(projectId) ? projectId[0] : projectId;
    if (!projectIdStr) return toast.error("Project ID missing");

    const newTask = await createTask({
      title,
      description,
      assignee,
      projectId: projectIdStr,
      status: "Pending",
    });

    if (newTask) {
      toast.success("Task created successfully!");
      router.push(`/user/projects/${projectIdStr}/tasks`);
    }
  };

  return (
    <UserLayout>
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <Breadcrumb items={[
            { label: "Projects", href: "/user/projects" },
            { label: "Project", href: `/user/projects/${projectId}` },
            { label: "Create Task" }
          ]} />

          <Card className="p-6 mb-6">
            <h1 className="text-2xl font-semibold text-gray-900 mb-2">Create Task</h1>
            <p className="text-gray-600">Add a new task to this project</p>
          </Card>

          {fetching ? (
            <Card>
              <LoadingSpinner message="Loading members..." />
            </Card>
          ) : (
            <Card className="p-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                  label="Title"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="Enter task title"
                  required
                />

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Add a description"
                    rows={4}
                  />
                </div>

                <Select
                  label="Assignee"
                  value={assignee}
                  onChange={e => setAssignee(e.target.value)}
                  options={[
                    { value: "", label: "Select assignee" },
                    ...members.map(m => ({ value: m.email, label: `${m.username} (${m.email})` }))
                  ]}
                  required
                />

                <div className="flex gap-2 pt-4">
                  <Button type="submit" disabled={loading}>
                    {loading ? "Creating..." : "Create Task"}
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => router.push(`/user/projects/${projectId}/tasks`)}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </Card>
          )}
        </div>
      </div>
    </UserLayout>
  );
}
