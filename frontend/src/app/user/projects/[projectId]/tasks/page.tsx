"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import UserLayout from "@/components/layout/UserLayout";
import { useTasks, Task } from "@/hooks/useTasks";

export default function ProjectTasksPage() {
    const { projectId } = useParams();
    const router = useRouter();
    const { tasks, loading, error, fetchTasksByProject } = useTasks();
    const [projectTasks, setProjectTasks] = useState<Task[]>([]);

    const normalizeStatus = (status: number | string): "Pending" | "InProgress" | "Completed" => {
        if (status === 0 || status === "0") return "Pending";
        if (status === 1 || status === "1") return "InProgress";
        if (status === 2 || status === "2") return "Completed";
        return "Pending";
    };

    useEffect(() => {
        const loadTasks = async () => {
            if (!projectId) return;

            const projectIdStr = Array.isArray(projectId) ? projectId[0] : projectId;
            const data = await fetchTasksByProject(projectIdStr);
            if (!data) return;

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

    const getStatusBadge = (status: string) => {
        const statusMap: Record<string, { label: string; className: string }> = {
            "Pending": { label: "To Do", className: "bg-gray-100 text-gray-700" },
            "InProgress": { label: "In Progress", className: "bg-blue-100 text-blue-700" },
            "Completed": { label: "Done", className: "bg-green-100 text-green-700" },
        };
        return statusMap[status] || { label: "Unknown", className: "bg-gray-100 text-gray-700" };
    };

    return (
        <UserLayout>
            <div className="min-h-screen bg-gray-50 p-6">
                <div className="max-w-7xl mx-auto">
                    <div className="mb-4 text-sm text-gray-600">
                        <Link href="/user/projects" className="hover:text-blue-600">Projects</Link>
                        <span className="mx-2">/</span>
                        <Link href={`/user/projects/${projectId}`} className="hover:text-blue-600">Project</Link>
                        <span className="mx-2">/</span>
                        <span className="text-gray-900 font-medium">Tasks</span>
                    </div>

                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
                        <div className="flex items-start justify-between">
                            <div className="flex-1">
                                <h1 className="text-2xl font-semibold text-gray-900 mb-2">Project Tasks</h1>
                                <p className="text-gray-600">Manage and track all tasks for this project</p>
                            </div>
                            <button
                                onClick={handleAddTask}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm font-medium"
                            >
                                Create task
                            </button>
                        </div>
                    </div>

                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4 text-sm">
                            {error}
                        </div>
                    )}

                    {loading ? (
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
                            <p className="text-gray-500">Loading tasks...</p>
                        </div>
                    ) : projectTasks.length === 0 ? (
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
                            <p className="text-gray-600 mb-4">No tasks found for this project</p>
                            <button
                                onClick={handleAddTask}
                                className="inline-block bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition text-sm"
                            >
                                Create your first task
                            </button>
                        </div>
                    ) : (
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                            <table className="w-full">
                                <thead className="bg-gray-50 border-b border-gray-200">
                                    <tr>
                                        <th className="text-left px-6 py-3 text-xs font-medium text-gray-600 uppercase tracking-wider">Task</th>
                                        <th className="text-left px-6 py-3 text-xs font-medium text-gray-600 uppercase tracking-wider">Assignee</th>
                                        <th className="text-left px-6 py-3 text-xs font-medium text-gray-600 uppercase tracking-wider">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {projectTasks.map(task => {
                                        const statusBadge = getStatusBadge(task.status);
                                        return (
                                            <tr key={task.taskId} className="hover:bg-gray-50">
                                                <td className="px-6 py-4">
                                                    <div className="font-medium text-gray-900">{task.title}</div>
                                                    <div className="text-sm text-gray-500 mt-1">{task.description || "No description"}</div>
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-700">
                                                    {task.assignee}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded ${statusBadge.className}`}>
                                                        {statusBadge.label}
                                                    </span>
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
