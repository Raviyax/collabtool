"use client";

import { useState, useRef } from "react";
import { getToken, logout } from "@/lib/auth";
import api from "@/lib/api";

export interface Task {
    taskId: string;
    title: string;
    description: string;
    assignee: string;
    status: "Pending" | "InProgress" | "Completed";
    projectId: string;
}

export function useTasks() {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const creatingRef = useRef(false);

    const handleError = (err: unknown, fallback = "Something went wrong") => {
        let message = fallback;
        if (typeof err === "object" && err !== null) {
            const axiosError = err as { response?: { data?: { message?: string } } };
            message = axiosError.response?.data?.message || message;
        }
        setError(message);
        return message;
    };

    const fetchTasksByProject = async (projectId: string) => {
        setLoading(true);
        setError("");
        try {
            const token = getToken();
            if (!token) return logout();

            const res = await api.get<Task[]>(`/taskservice/tasks/project/${projectId}`, {
                headers: { Authorization: `Bearer ${token}` },
            });

            setTasks(res.data);
            return res.data;
        } catch (err) {
            handleError(err, "Failed to fetch tasks");
            return [];
        } finally {
            setLoading(false);
        }
    };

    const createTask = async (task: Omit<Task, "taskId">) => {
        if (creatingRef.current) return null;
        creatingRef.current = true;
        setError("");

        try {
            const token = getToken();
            if (!token) return logout();

            const res = await api.post<Task>("/taskservice/tasks", task, {
                headers: { Authorization: `Bearer ${token}` },
            });

            setTasks(prev => [...prev, res.data]);
            return res.data;
        } catch (err) {
            handleError(err, "Failed to create task");
            return null;
        } finally {
            creatingRef.current = false;
        }
    };

    return { tasks, loading, error, fetchTasksByProject, createTask };
}
