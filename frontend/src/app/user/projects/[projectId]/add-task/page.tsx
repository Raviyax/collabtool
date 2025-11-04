"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import UserLayout from "@/components/layout/UserLayout";
import { useTasks } from "@/hooks/useTasks";
import api from "@/lib/api";
import { getToken } from "@/lib/auth";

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
                    toast.error("No project members found in local storage.");
                    setFetching(false);
                    return;
                }

                const allUserIds: string[] = JSON.parse(stored);
                if (!Array.isArray(allUserIds) || allUserIds.length === 0) {
                    toast.error("Project members list is empty.");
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
            } catch (err) {
                console.error("Failed to fetch members:", err);
                toast.error("Failed to load project members.");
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
            <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100 flex items-center justify-center py-12 px-6">
                <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl border border-gray-100 p-10">
                    <h1 className="text-4xl font-extrabold text-blue-700 mb-6 text-center">
                        Add New Task
                    </h1>
                    <p className="text-center text-gray-600 mb-8 text-base">
                        Create a new task for your project by filling in the details below.
                    </p>

                    {fetching ? (
                        <div className="text-center text-gray-600 py-12 text-lg">
                            Loading members...
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-7">
                            {/* Title */}
                            <div>
                                <label className="block text-gray-700 font-semibold mb-2">
                                    Task Title <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={title}
                                    onChange={e => setTitle(e.target.value)}
                                    className="w-full border border-gray-300 rounded-xl px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                    placeholder="Enter task title"
                                    required
                                />
                            </div>

                            {/* Description */}
                            <div>
                                <label className="block text-gray-700 font-semibold mb-2">
                                    Description
                                </label>
                                <textarea
                                    value={description}
                                    onChange={e => setDescription(e.target.value)}
                                    className="w-full border border-gray-300 rounded-xl px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all min-h-[120px]"
                                    placeholder="Add a detailed task description (optional)"
                                />
                            </div>

                            {/* Assignee Dropdown */}
                            <div>
                                <label className="block text-gray-700 font-semibold mb-2">
                                    Assignee <span className="text-red-500">*</span>
                                </label>
                                <select
                                    value={assignee}
                                    onChange={e => setAssignee(e.target.value)}
                                    className="w-full border border-gray-300 rounded-xl px-4 py-3 text-gray-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                    required
                                >
                                    <option value="">Select assignee</option>
                                    {members.map(member => (
                                        <option key={member.userId} value={member.email}>
                                            {member.username} ({member.email})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Buttons */}
                            <div className="flex gap-3 pt-4">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl shadow-md transition-all focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
                                >
                                    {loading ? "Creating..." : "Create Task"}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => router.push(`/user/projects/${projectId}/tasks`)}
                                    className="flex-1 border border-gray-300 text-gray-700 font-semibold py-3 rounded-xl hover:bg-gray-50 transition-all"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </UserLayout>
    );
}
