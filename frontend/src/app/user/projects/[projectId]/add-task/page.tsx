"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import UserLayout from "@/components/layout/UserLayout";
import { useTasks } from "@/hooks/useTasks";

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

    useEffect(() => {
        const stored = localStorage.getItem("projectMembers");
        if (stored) {
            try {
                setMembers(JSON.parse(stored));
            } catch (err) {
                console.error("Failed to parse members:", err);
            }
        }
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title) return toast.error("Title is required");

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
            <div className="p-6">
                <div className="max-w-2xl mx-auto">
                    <div className="mb-4 text-sm text-gray-600">
                        <Link href="/user/projects" className="hover:text-blue-600">Projects</Link>
                        <span className="mx-2">/</span>
                        <Link href={`/user/projects/${projectId}`} className="hover:text-blue-600">Project</Link>
                        <span className="mx-2">/</span>
                        <span className="text-gray-900 font-medium">Create Task</span>
                    </div>

                    <h1 className="text-2xl font-semibold text-gray-800 mb-6">Create Task</h1>

                    <div className="bg-white rounded border border-gray-200 p-6">
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Title <span className="text-red-600">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={title}
                                    onChange={e => setTitle(e.target.value)}
                                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                                    placeholder="Enter task title"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Description
                                </label>
                                <textarea
                                    value={description}
                                    onChange={e => setDescription(e.target.value)}
                                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500 resize-none"
                                    placeholder="Add a description"
                                    rows={4}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Assignee <span className="text-red-600">*</span>
                                </label>
                                <select
                                    value={assignee}
                                    onChange={e => setAssignee(e.target.value)}
                                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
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

                            <div className="flex gap-2 pt-4">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm font-medium disabled:opacity-50"
                                >
                                    {loading ? "Creating..." : "Create Task"}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => router.push(`/user/projects/${projectId}/tasks`)}
                                    className="border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded text-sm font-medium"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </UserLayout>
    );
}
