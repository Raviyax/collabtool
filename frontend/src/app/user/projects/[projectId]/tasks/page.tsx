"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import UserLayout from "@/components/layout/UserLayout";
import { useTasks, Task } from "@/hooks/useTasks";


export default function ProjectTasksPage() {
    const { projectId } = useParams();
    const router = useRouter();
    const { tasks, loading, error, fetchTasksByProject } = useTasks();
    const [projectTasks, setProjectTasks] = useState<Task[]>([]);



    const normalizeStatus = (status: number | string) => {
        if (status === 0) return "Pending";
        if (status === 1) return "InProgress";
        if (status === 2) return "Completed";
        return String(status);
    };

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

    const TaskCard = ({ task }: { task: Task }) => {
        let statusColor = "bg-gray-100 text-gray-800";
        if (task.status === "Pending") statusColor = "bg-yellow-100 text-yellow-800";
        else if (task.status === "InProgress") statusColor = "bg-blue-100 text-blue-800";
        else if (task.status === "Completed") statusColor = "bg-green-100 text-green-800";

        return (
            <motion.div
                key={task.taskId}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="bg-white p-4 rounded-xl shadow border border-gray-200 flex justify-between items-center"
            >
                <div>
                    <h3 className="text-lg font-semibold text-gray-800">{task.title}</h3>
                    <p className="text-gray-600">{task.description || "No description"}</p>
                    <p className="text-sm text-gray-500 mt-1">Assignee: {task.assignee}</p>
                </div>
                <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${statusColor}`}
                >
                    {task.status}
                </span>
            </motion.div>
        );
    };

    return (
        <UserLayout>
            <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100 py-10 px-6 sm:px-12">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="max-w-5xl mx-auto mb-8 text-center"
                >
                    <h1 className="text-4xl font-extrabold text-blue-700 mb-2 tracking-tight">
                        Project Tasks
                    </h1>
                    <p className="text-gray-600 text-lg">
                        View and manage tasks for this project
                    </p>
                </motion.div>

                <div className="max-w-4xl mx-auto">
                    <div className="flex justify-end mb-6">
                        <button
                            onClick={handleAddTask}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-2 rounded-lg shadow transition"
                        >
                            + Add Task
                        </button>
                    </div>

                    {loading ? (
                        <div className="text-center text-gray-600 text-lg py-20">
                            Loading tasks...
                        </div>
                    ) : error ? (
                        <div className="text-center text-red-600 text-lg py-20">{error}</div>
                    ) : projectTasks.length === 0 ? (
                        <div className="text-center text-gray-500 text-lg py-20">
                            No tasks found for this project.
                        </div>
                    ) : (
                        <div className="grid gap-4">
                            {projectTasks.map(task => (
                                <TaskCard key={task.taskId} task={task} />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </UserLayout>
    );
}
