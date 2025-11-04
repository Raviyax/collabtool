"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import UserLayout from "@/components/layout/UserLayout";
import { useTasks, Task } from "@/hooks/useTasks";

export default function ProjectTasksPage() {
    const { projectId } = useParams();
    const router = useRouter();
    const { tasks, loading, error, fetchTasksByProject } = useTasks();
    const [projectTasks, setProjectTasks] = useState<Task[]>([]);

    useEffect(() => {
        const loadTasks = async () => {
            if (!projectId) return;

            const projectIdStr = Array.isArray(projectId) ? projectId[0] : projectId;
            const data = await fetchTasksByProject(projectIdStr);
            if (!data) return;

            const normalizeStatus = (status: number | string): "Pending" | "InProgress" | "Completed" => {
                if (status === 0 || status === "0") return "Pending";
                if (status === 1 || status === "1") return "InProgress";
                if (status === 2 || status === "2") return "Completed";
                return "Pending";
            };

            const uniqueTasks: Task[] = Array.from(
                new Map(
                    data.map(t => [
                        t.taskId,
                        {
                            ...t,
                            status: normalizeStatus(t.status),
                        } as Task,
                    ])
                ).values()
            );

            setProjectTasks(uniqueTasks);
        };

        loadTasks();
    }, [projectId]);

    const handleAddTask = () => {
        router.push(`/user/projects/${projectId}/add-task`);
    };

    const getStatusStyle = (status: string) => {
        switch (status) {
            case "Pending":
                return "bg-yellow-200/30 text-yellow-800 border border-yellow-300";
            case "InProgress":
                return "bg-gray-200/30 text-gray-900 border border-gray-400";
            case "Completed":
                return "bg-green-200/30 text-green-800 border border-green-300";
            default:
                return "bg-gray-100 text-gray-700";
        }
    };

    return (
        <UserLayout>
            <div className="min-h-screen bg-neutral-100 py-8 px-6 sm:px-10 transition-colors">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    className="max-w-6xl mx-auto mb-6"
                >
                    <div className="flex justify-between items-center">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">Project Tasks</h1>
                            <p className="text-gray-500 text-sm mt-1">
                                Manage and track all tasks for this project.
                            </p>
                        </div>

                        <button
                            onClick={handleAddTask}
                            className="bg-black hover:bg-gray-900 text-white px-5 py-2 rounded-xl font-medium shadow-md transition-all"
                        >
                            Create task
                        </button>
                    </div>
                </motion.div>

                {/* Content */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6 }}
                    className="max-w-6xl mx-auto bg-white/90 backdrop-blur-lg shadow-lg rounded-2xl overflow-hidden border border-gray-200"
                >
                    {loading ? (
                        <div className="text-center text-gray-600 text-lg py-20">Loading tasks...</div>
                    ) : error ? (
                        <div className="text-center text-red-600 text-lg py-20">{error}</div>
                    ) : projectTasks.length === 0 ? (
                        <div className="text-center text-gray-600 py-20">
                            <p className="mb-4">No tasks found for this project.</p>
                            <button
                                onClick={handleAddTask}
                                className="bg-black hover:bg-gray-900 text-white px-5 py-2 rounded-xl font-medium shadow-md transition-all"
                            >
                                Create your first task
                            </button>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-100">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                            Title
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                            Description
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                            Assignee
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                            Status
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-100">
                                    {projectTasks.map((task, index) => (
                                        <motion.tr
                                            key={task.taskId}
                                            initial={{ opacity: 0, y: 5 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ duration: 0.3, delay: index * 0.04 }}
                                            className="hover:bg-gray-50 transition-all"
                                        >
                                            <td className="px-6 py-4 text-gray-900 font-medium">{task.title}</td>
                                            <td className="px-6 py-4 text-gray-600 text-sm">
                                                {task.description || "No description provided."}
                                            </td>
                                            <td className="px-6 py-4 text-gray-800 text-sm">
                                                {task.assignee || "Unassigned"}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span
                                                    className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(
                                                        task.status
                                                    )}`}
                                                >
                                                    {task.status}
                                                </span>
                                            </td>
                                        </motion.tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </motion.div>
            </div>
        </UserLayout>
    );
}
