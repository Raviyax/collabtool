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
    const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
    const router = useRouter();

    // Get current user email from JWT
    const getCurrentUserEmail = useCallback((): string | null => {
        const token = getToken();
        if (!token) return null;
        try {
            const payload = JSON.parse(atob(token.split(".")[1])) as { email: string };
            console.log("Decoded JWT payload:", payload);
            return payload.email;
        } catch (err) {
            console.error("Failed to decode token:", err);
            return null;
        }
    }, []);

    const currentUserEmail = getCurrentUserEmail();
    console.log("Current user email:", currentUserEmail);

    // Load users and exclude current user by email
    const loadUsers = useCallback(async () => {
        try {
            const fetchedUsers = await fetchUsers();
            console.log("Fetched users (raw):", fetchedUsers);

            if (fetchedUsers && Array.isArray(fetchedUsers)) {
                // Use email as unique ID
                const otherUsers = fetchedUsers.filter(u => u.email !== currentUserEmail);
                console.log("Users after excluding current user:", otherUsers);
                setUsers(otherUsers);
            } else {
                setUsers([]);
            }
        } catch (err) {
            console.error("Error loading users:", err);
            toast.error("Failed to load users");
        }
    }, [fetchUsers, currentUserEmail]);

    useEffect(() => {
        loadUsers();
    }, [loadUsers]);

    // Automatically add current user to selected members
    useEffect(() => {
        if (currentUserEmail) {
            setSelectedUsers(prev => {
                if (!prev.includes(currentUserEmail)) {
                    console.log("Adding current user to selectedUsers:", currentUserEmail);
                    return [...prev, currentUserEmail];
                }
                return prev;
            });
        }
    }, [currentUserEmail]);

    const toggleUserSelection = (email: string) => {
        setSelectedUsers(prev => {
            const updated = prev.includes(email)
                ? prev.filter(e => e !== email)
                : [...prev, email];
            console.log("Selected users after toggle:", updated);
            return updated;
        });
    };

    const handleCreate = async (data: { name: string; description?: string }) => {
        if (submitting) return;
        setSubmitting(true);

        try {
            const project = await createProject({
                ...data,
                members: selectedUsers,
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
                                    <p className="text-gray-500 text-sm">No other users available</p>
                                ) : (
                                    users.map(user => (
                                        <label
                                            key={user.email} // use email as key
                                            className="flex items-center space-x-3 py-1 cursor-pointer"
                                        >
                                            <input
                                                type="checkbox"
                                                checked={selectedUsers.includes(user.email)}
                                                onChange={() => toggleUserSelection(user.email)}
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