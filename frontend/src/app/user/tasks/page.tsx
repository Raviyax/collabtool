"use client";

import { useEffect, useState } from "react";
import { useTasks } from "@/hooks/useTasks";
import { getToken } from "@/lib/auth";
import UserLayout from "@/components/layout/UserLayout";
import toast from "react-hot-toast";

export default function UserTasksPage() {
    const { tasks, loading, error, fetchTasksByUser, deleteTask } = useTasks();
    const [userEmail, setUserEmail] = useState<string | null>(null);

    // Decode JWT once on mount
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

    // Fetch tasks once
    useEffect(() => {
        if (userEmail) {
            fetchTasksByUser(userEmail);
        }
    }, [userEmail, fetchTasksByUser]); 

    const getStatusText = (status: number | string) => {
        switch (status) {
            case 0:
            case "0":
            case "Pending":
                return "Pending";
            case 1:
            case "1":
            case "InProgress":
                return "In Progress";
            case 2:
            case "2":
            case "Completed":
                return "Completed";
            default:
                return "Unknown";
        }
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
            <div className="min-h-screen flex flex-col items-center justify-start bg-gradient-to-br from-blue-50 via-white to-blue-100 px-4 py-6">
                <h1 className="text-4xl font-extrabold mb-8 text-center text-blue-700 tracking-tight">
                    My Tasks
                </h1>

                <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {loading && <p className="text-blue-700">Loading tasks...</p>}
                    {error && <p className="text-red-600">{error}</p>}

                    {tasks.map(task => (
                        <div
                            key={task.taskId}
                            className="bg-white rounded-2xl shadow-2xl p-6 hover:shadow-inner transition-shadow flex flex-col justify-between"
                        >
                            <div>
                                <h2 className="text-xl font-semibold text-blue-900">{task.title}</h2>
                                <p className="text-gray-700 my-2">{task.description}</p>
                                <p className={`mt-2 font-medium ${getStatusText(task.status) === "Completed" ? "text-green-600" :
                                    getStatusText(task.status) === "In Progress" ? "text-yellow-600" :
                                        "text-red-600"
                                    }`}>
                                    Status: {getStatusText(task.status)}
                                </p>
                            </div>

                            <div className="mt-4 flex justify-between">
                                <button
                                    onClick={() => handleUpdate(task.taskId)}
                                    className="bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-1 px-3 rounded-lg transition"
                                >
                                    Update
                                </button>
                                <button
                                    onClick={() => handleDelete(task.taskId)}
                                    className="bg-red-500 hover:bg-red-600 text-white font-semibold py-1 px-3 rounded-lg transition"
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    ))}

                    {!loading && tasks.length === 0 && (
                        <p className="text-blue-700 mt-4 col-span-full text-center">
                            No tasks assigned to you.
                        </p>
                    )}
                </div>
            </div>
        </UserLayout>
    );
}
