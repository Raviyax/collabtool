"use client";

import { useEffect, useState } from "react";
import { useTasks } from "@/hooks/useTasks";
import { getToken } from "@/lib/auth";
import UserLayout from "@/components/layout/UserLayout";
import toast from "react-hot-toast";

export default function UserTasksPage() {
    const { tasks, loading, error, fetchTasksByUser, deleteTask } = useTasks();
    const [userEmail, setUserEmail] = useState<string | null>(null);

    useEffect(() => {
        const token = getToken();
        if (!token) return;

        try {
            const payload = JSON.parse(atob(token.split(".")[1])) as { email: string };
            setUserEmail(payload.email);
        } catch (err) {
            console.error("Failed to decode token:", err);
        }
    }, []);

    useEffect(() => {
        if (userEmail) {
            fetchTasksByUser(userEmail);
        }
    }, [userEmail, fetchTasksByUser]);

    const getStatusBadge = (status: number | string) => {
        const statusMap: Record<string, { label: string; className: string }> = {
            "0": { label: "To Do", className: "bg-gray-100 text-gray-700" },
            "1": { label: "In Progress", className: "bg-blue-100 text-blue-700" },
            "2": { label: "Done", className: "bg-green-100 text-green-700" },
        };
        const key = String(status);
        return statusMap[key] || { label: "Unknown", className: "bg-gray-100 text-gray-700" };
    };

    const handleDelete = async (taskId: string) => {
        if (!confirm("Are you sure you want to delete this task?")) return;

        try {
            await deleteTask(taskId);
            toast.success("Task deleted successfully");
        } catch (err) {
            toast.error("Failed to delete task");
        }
    };

    const handleUpdate = (taskId: string) => {
        window.location.href = `/user/tasks/update/${taskId}`;
    };

    return (
        <UserLayout>
            <div className="min-h-screen bg-gray-50 p-6">
                <div className="max-w-7xl mx-auto">
                    <div className="mb-4 text-sm text-gray-600">
                        <span className="text-gray-900 font-medium">Tasks</span>
                    </div>
                    <h1 className="text-2xl font-semibold text-gray-900 mb-6">My Tasks</h1>

                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4 text-sm">
                            {error}
                        </div>
                    )}

                    {loading ? (
                        <div className="bg-white rounded border border-gray-200 p-8 text-center">
                            <p className="text-gray-500">Loading tasks...</p>
                        </div>
                    ) : tasks.length === 0 ? (
                        <div className="bg-white rounded border border-gray-200 p-12 text-center">
                            <p className="text-gray-600">No tasks assigned to you</p>
                        </div>
                    ) : (
                        <div className="bg-white rounded border border-gray-200 overflow-hidden">
                            <table className="w-full">
                                <thead className="bg-gray-50 border-b border-gray-200">
                                    <tr>
                                        <th className="text-left px-6 py-3 text-xs font-medium text-gray-600 uppercase">Task</th>
                                        <th className="text-left px-6 py-3 text-xs font-medium text-gray-600 uppercase">Status</th>
                                        <th className="text-right px-6 py-3 text-xs font-medium text-gray-600 uppercase">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {tasks.map(task => {
                                        const statusBadge = getStatusBadge(task.status);
                                        return (
                                            <tr key={task.taskId} className="hover:bg-gray-50">
                                                <td className="px-6 py-4">
                                                    <div className="font-medium text-gray-900">{task.title}</div>
                                                    <div className="text-sm text-gray-500 mt-1">{task.description}</div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded ${statusBadge.className}`}>
                                                        {statusBadge.label}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <button
                                                            onClick={() => handleUpdate(task.taskId)}
                                                            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                                                        >
                                                            Update
                                                        </button>
                                                        <button
                                                            onClick={() => handleDelete(task.taskId)}
                                                            className="text-red-600 hover:text-red-800 text-sm font-medium"
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </UserLayout>
    );
}
