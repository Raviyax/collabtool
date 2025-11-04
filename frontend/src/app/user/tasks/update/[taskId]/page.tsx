"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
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
        } catch (err) {
            toast.error("Failed to update task");
            console.error(err);
        }
    };

    if (loading) {
        return (
            <UserLayout>
                <div className="flex items-center justify-center p-8">
                    <p className="text-gray-700">Loading task details...</p>
                </div>
            </UserLayout>
        );
    }

    if (!task) {
        return (
            <UserLayout>
                <div className="flex items-center justify-center p-8">
                    <p className="text-red-600">Task not found</p>
                </div>
            </UserLayout>
        );
    }

    return (
        <UserLayout>
            <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-6">
                <div className="w-full max-w-2xl bg-white shadow-md rounded-2xl p-8">
                    {/* Breadcrumb */}
                    <div className="mb-6 text-sm text-gray-500">
                        <Link href="/user/tasks" className="hover:text-gray-900 font-medium">
                            Tasks
                        </Link>
                        <span className="mx-2">/</span>
                        <span className="text-gray-900 font-semibold">Update Task</span>
                    </div>

                    <h1 className="text-2xl font-bold text-gray-900 mb-8">Update Task</h1>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Title */}
                        <div>
                            <label className="block text-gray-900 font-medium mb-2">Title</label>
                            <input
                                type="text"
                                name="title"
                                value={task.title}
                                onChange={handleChange}
                                className="w-full border border-gray-300 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-700"
                                required
                            />
                        </div>

                        {/* Description */}
                        <div>
                            <label className="block text-gray-900 font-medium mb-2">Description</label>
                            <textarea
                                name="description"
                                value={task.description}
                                onChange={handleChange}
                                className="w-full border border-gray-300 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-700 resize-none"
                                rows={5}
                                required
                            />
                        </div>

                        {/* Assignee */}
                        <div>
                            <label className="block text-gray-900 font-medium mb-2">Assignee</label>
                            <input
                                type="text"
                                name="assignee"
                                value={task.assignee}
                                onChange={handleChange}
                                className="w-full border border-gray-300 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-700"
                                required
                            />
                        </div>

                        {/* Status */}
                        <div>
                            <label className="block text-gray-900 font-medium mb-2">Status</label>
                            <select
                                name="status"
                                value={task.status}
                                onChange={handleChange}
                                className="w-full border border-gray-300 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-700"
                            >
                                <option value="Pending">To Do</option>
                                <option value="InProgress">In Progress</option>
                                <option value="Completed">Done</option>
                            </select>
                        </div>

                        {/* Buttons */}
                        <div className="flex gap-4 pt-4">
                            <button
                                type="submit"
                                className="flex-1 bg-gray-900 hover:bg-gray-800 text-white font-semibold py-3 rounded-xl transition-all"
                            >
                                Save Changes
                            </button>
                            <button
                                type="button"
                                onClick={() => router.push("/user/tasks")}
                                className="flex-1 border border-gray-300 hover:bg-gray-100 text-gray-900 font-semibold py-3 rounded-xl transition-all"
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
