"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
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
            router.push(`/user/projects`);
        }
    };

    return (
        <UserLayout>
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100 p-6">
                <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl p-8">
                    <h1 className="text-3xl font-bold text-blue-700 mb-8 text-center">
                        + Add Task
                    </h1>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Title */}
                        <div>
                            <label className="block text-gray-700 font-medium mb-2">
                                Title <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                value={title}
                                onChange={e => setTitle(e.target.value)}
                                className="w-full border border-gray-300 rounded-xl px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                                placeholder="Enter task title"
                                required
                            />
                        </div>

                        {/* Description */}
                        <div>
                            <label className="block text-gray-700 font-medium mb-2">
                                Description
                            </label>
                            <textarea
                                value={description}
                                onChange={e => setDescription(e.target.value)}
                                className="w-full border border-gray-300 rounded-xl px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition min-h-[120px]"
                                placeholder="Add a detailed task description (optional)"
                            />
                        </div>

                        {/* Assignee Dropdown */}
                        <div>
                            <label className="block text-gray-700 font-medium mb-2">
                                Assignee <span className="text-red-500">*</span>
                            </label>
                            <select
                                value={assignee}
                                onChange={e => setAssignee(e.target.value)}
                                className="w-full border border-gray-300 rounded-xl px-4 py-3 text-gray-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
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

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl shadow-md transition-all focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
                        >
                            {loading ? "Creating..." : "Create Task"}
                        </button>
                    </form>
                </div>
            </div>
        </UserLayout>
    );
}
