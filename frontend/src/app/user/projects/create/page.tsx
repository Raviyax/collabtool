"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import UserLayout from "@/components/layout/UserLayout";
import ProjectForm from "@/components/projects/ProjectForm";
import { useProjects, User } from "@/hooks/useProjects";
import { getToken } from "@/lib/auth";

export default function CreateProjectPage() {
  const { createProject, fetchUsers } = useProjects();
  const [submitting, setSubmitting] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const router = useRouter();

  const getCurrentUserId = useCallback((): string | null => {
    const token = getToken();
    if (!token) return null;
    try {
      const payload = JSON.parse(atob(token.split(".")[1])) as { nameid: string };
      return payload.nameid;
    } catch (err) {
      console.error("Failed to decode token:", err);
      return null;
    }
  }, []);

  const currentUserId = getCurrentUserId();

  const loadUsers = useCallback(async () => {
    try {
      const fetchedUsers = await fetchUsers();
      if (fetchedUsers && Array.isArray(fetchedUsers)) {
        const otherUsers = fetchedUsers.filter((u) => u.userId !== currentUserId);
        setUsers(otherUsers);
      } else {
        setUsers([]);
      }
    } catch (err) {
      console.error("Error loading users:", err);
      toast.error("Failed to load users");
    }
  }, [fetchUsers, currentUserId]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    if (currentUserId) {
      setSelectedUserIds((prev) => {
        if (!prev.includes(currentUserId)) {
          return [...prev, currentUserId];
        }
        return prev;
      });
    }
  }, [currentUserId]);

  const toggleUserSelection = (userId: string) => {
    setSelectedUserIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  const handleCreate = async (data: { name: string; description?: string }) => {
    if (submitting) return;
    setSubmitting(true);

    try {
      const project = await createProject({
        ...data,
        members: selectedUserIds.map((userId) => {
          const user = users.find((u) => u.userId === userId);
          return {
            userId,
            username: user?.username || userId,
            email: user?.email || "",
          };
        }),
      });

      if (project) {
        toast.success("Project created successfully!");
        router.push("/user/projects");
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : typeof err === "string" ? err : "Failed to create project";
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <UserLayout>
      <div className="p-6">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-2xl font-semibold text-gray-800 mb-6">Create Project</h1>

          <div className="bg-white rounded border border-gray-200 p-6 space-y-6">
            <ProjectForm submitLabel="Create" onSubmit={handleCreate} submitting={submitting} />

            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-3">Team Members</h3>
              <div className="max-h-48 overflow-y-auto border border-gray-200 rounded p-3 space-y-2">
                {users.length === 0 ? (
                  <p className="text-sm text-gray-500">No other users available</p>
                ) : (
                  users.map((user) => (
                    <label key={user.userId} className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-1 rounded">
                      <input
                        type="checkbox"
                        checked={selectedUserIds.includes(user.userId)}
                        onChange={() => toggleUserSelection(user.userId)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">{user.name}</span>
                    </label>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </UserLayout>
  );
}
