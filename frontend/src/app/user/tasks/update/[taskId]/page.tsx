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
                    <p className="text-gray-500">Loading task details...</p>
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
            <div className="min-h-screen bg-gray-50 p-6">
                <div className="max-w-7xl mx-auto">
                    <div className="mb-4 text-sm text-gray-600">
                        <Link href="/user/tasks" className="hover:text-blue-600">Tasks</Link>
                        <span className="mx-2">/</span>
                        <span className="text-gray-900 font-medium">Update Task</span>
                    </div>

                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
                        <h1 className="text-2xl font-semibold text-gray-900 mb-2">Update Task</h1>
                        <p className="text-gray-600">Modify task details and status</p>
                    </div>

                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Title
                                </label>
                                <input
                                    type="text"
                                    name="title"
                                    value={task.title}
                                    onChange={handleChange}
                                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Description
                                </label>
                                <textarea
                                    name="description"
                                    value={task.description}
                                    onChange={handleChange}
                                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500 resize-none"
                                    rows={4}
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Assignee
                                </label>
                                <input
                                    type="text"
                                    name="assignee"
                                    value={task.assignee}
                                    onChange={handleChange}
                                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Status
                                </label>
                                <select
                                    name="status"
                                    value={task.status}
                                    onChange={handleChange}
                                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                                >
                                    <option value="Pending">To Do</option>
                                    <option value="InProgress">In Progress</option>
                                    <option value="Completed">Done</option>
                                </select>
                            </div>

                            <div className="flex gap-2 pt-4">
                                <button
                                    type="submit"
                                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm font-medium"
                                >
                                    Save Changes
                                </button>
                                <button
                                    type="button"
                                    onClick={() => router.push("/user/tasks")}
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
