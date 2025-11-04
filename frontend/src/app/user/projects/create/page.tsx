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

  // Get current user ID from JWT
  const getCurrentUserId = useCallback((): string | null => {
    const token = getToken();
    if (!token) return null;
    try {
      const payload = JSON.parse(atob(token.split(".")[1])) as {
        nameid: string;
      };
      return payload.nameid;
    } catch (err) {
      console.error("Failed to decode token:", err);
      return null;
    }
  }, []);

  const currentUserId = getCurrentUserId();

  // Load users and exclude current user by ID
  const loadUsers = useCallback(async () => {
    try {
      const fetchedUsers = await fetchUsers();
      if (fetchedUsers && Array.isArray(fetchedUsers)) {
        const otherUsers = fetchedUsers.filter(
          (u) => u.userId !== currentUserId
        );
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

  // Automatically add current user to selected members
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
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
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
        router.push("/user/dashboard");
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : typeof err === "string"
          ? err
          : "Failed to create project";
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <UserLayout>
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-blue-100 px-4">
        <div className="w-full max-w-xl bg-white shadow-2xl rounded-2xl p-10 border border-blue-100">
          <h2 className="text-4xl font-extrabold mb-8 text-center text-blue-700 tracking-tight">
            Create a New Project
          </h2>

          <div className="bg-gradient-to-r from-blue-50 to-white rounded-xl p-6 shadow-inner space-y-6">
            <ProjectForm
              submitLabel="Create"
              onSubmit={handleCreate}
              submitting={submitting}
            />

            {/* Members selection */}
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">
                Add Members
              </h3>
              <div className="max-h-48 overflow-y-auto border border-gray-200 rounded-lg p-3 bg-white">
                {users.length === 0 ? (
                  <p className="text-gray-500 text-sm">
                    No other users available
                  </p>
                ) : (
                  users.map((user) => (
                    <label
                      key={user.userId}
                      className="flex items-center space-x-3 py-1 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedUserIds.includes(user.userId)}
                        onChange={() => toggleUserSelection(user.userId)}
                        className="accent-blue-600"
                      />
                      <span className="text-gray-700">{user.name}</span>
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
