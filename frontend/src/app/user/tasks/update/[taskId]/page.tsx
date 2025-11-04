"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getToken, logout } from "@/lib/auth";
import api from "@/lib/api";
import { Task } from "@/hooks/useTasks";
import UserLayout from "@/components/layout/UserLayout";
import toast from "react-hot-toast";

export default function UpdateTaskPage() {
    const { taskId } = useParams();
    const router = useRouter();
    const [task, setTask] = useState<Task | null>(null);
    const [loading, setLoading] = useState(false);

    // helper to convert string -> enum number
    const getStatusCode = (status: string | number) => {
        switch (status) {
            case "Pending":
                return 0;
            case "InProgress":
                return 1;
            case "Completed":
                return 2;
            default:
                return 0;
        }
    };

    // Fetch specific task by ID
    useEffect(() => {
        console.log("[DEBUG] Task ID from URL params:", taskId);
        const fetchTask = async () => {
            if (!taskId) return;
            setLoading(true);
            try {
                const token = getToken();
                if (!token) return logout();

                const res = await api.get<Task>(`/taskservice/tasks/${taskId}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                console.log("[DEBUG] Task data fetched:", res.data);
                setTask(res.data);
            } catch (err) {
                toast.error("Failed to load task details");
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchTask();
    }, [taskId]);

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
    ) => {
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

            // convert status to enum numeric before sending
            const payload = {
                taskId: task.taskId,
                title: task.title,
                description: task.description,
                assignee: task.assignee,
                status: getStatusCode(task.status),
                projectId: task.projectId || "",
            };

            console.log("[DEBUG] Sending payload:", payload);

            await api.put(`/taskservice/tasks/${task.taskId}`, payload, {
                headers: { Authorization: `Bearer ${token}` },
            });

            toast.success("Task updated successfully!");
            router.push("/user/tasks");
        } catch (err) {
            toast.error("Failed to update task");
            console.error(err);
        }
    };

    if (loading) {
        return (
            <UserLayout>
                <div className="flex justify-center items-center min-h-screen text-blue-700">
                    Loading task details...
                </div>
            </UserLayout>
        );
    }

    if (!task) {
        return (
            <UserLayout>
                <div className="flex justify-center items-center min-h-screen text-red-600">
                    Task not found.
                </div>
            </UserLayout>
        );
    }

    return (
        <UserLayout>
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-blue-100 px-4 py-8">
                <div className="w-full max-w-2xl bg-white shadow-2xl rounded-2xl p-8 text-gray-900">
                    <h1 className="text-3xl font-bold text-blue-700 mb-6 text-center">
                        Update Task
                    </h1>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">
                                Title
                            </label>
                            <input
                                type="text"
                                name="title"
                                value={task.title}
                                onChange={handleChange}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">
                                Description
                            </label>
                            <textarea
                                name="description"
                                value={task.description}
                                onChange={handleChange}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 h-28 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">
                                Assignee
                            </label>
                            <input
                                type="text"
                                name="assignee"
                                value={task.assignee}
                                onChange={handleChange}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">
                                Status
                            </label>
                            <select
                                name="status"
                                value={task.status}
                                onChange={handleChange}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                            >
                                <option value="Pending">Pending</option>
                                <option value="InProgress">In Progress</option>
                                <option value="Completed">Completed</option>
                            </select>
                        </div>

                        <div className="flex justify-between mt-8">
                            <button
                                type="submit"
                                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition"
                            >
                                Save Changes
                            </button>

                            <button
                                type="button"
                                onClick={() => router.push("/user/tasks")}
                                className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-2 px-4 rounded-lg transition"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </UserLayout>
    );
}
