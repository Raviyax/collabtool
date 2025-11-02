"use client";

import { useState, useRef, useCallback } from "react";
import { jwtDecode } from "jwt-decode";
import { getToken, logout } from "@/lib/auth";
import api from "@/lib/api";

// Project type
export interface Project {
    projectId: string;
    name: string;
    description?: string;
    createdBy: string;
    members: {
        userId: string;
        username: string;
        email: string;
    }[];
}

// Frontend User type
export interface User {
    userId: string;
    username: string;
    name: string;
    email: string;
}

// API response for users
type ApiUser = {
    userId: string;
    username: string;
    fullName?: string;
    name?: string;
    email: string;
};

// JWT payload type
type JwtPayload = {
    nameid: string;
    name: string;
    email: string;
    role: string;
};

export function useProjects() {
    const [projects, setProjects] = useState<Project[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const creatingRef = useRef(false);

    const getUserFromToken = (): { id: string; name: string; email: string } | null => {
        const token = getToken();
        if (!token) return null;
        try {
            const decoded = jwtDecode<JwtPayload>(token);
            return { id: decoded.nameid, name: decoded.name, email: decoded.email };
        } catch {
            return null;
        }
    };

    const handleError = (err: unknown, fallback = "Something went wrong") => {
        let message = fallback;
        if (typeof err === "object" && err !== null) {
            const axiosError = err as { response?: { data?: { message?: string } } };
            message = axiosError.response?.data?.message || message;
        }
        setError(message);
        return message;
    };

    const fetchProjectsByUser = useCallback(async (): Promise<Project[]> => {
        setLoading(true);
        setError("");
        try {
            const token = getToken();
            if (!token) {
                logout();
                return [];
            }

            const user = getUserFromToken();
            if (!user) {
                logout();
                return [];
            }

            const res = await api.get<Project[]>(`/taskservice/projects/user/${user.id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });

            setProjects(res.data ?? []);
            return res.data ?? [];
        } catch (err) {
            handleError(err, "Failed to fetch projects");
            return [];
        } finally {
            setLoading(false);
        }
    }, []);

    const createProject = useCallback(
        async (data: { name: string; description?: string; members?: { userId: string; username: string; email: string }[] }): Promise<Project | null> => {
            if (creatingRef.current) return null;
            creatingRef.current = true;

            try {
                const token = getToken();
                if (!token) {
                    logout();
                    return null;
                }

                const user = getUserFromToken();
                if (!user) {
                    logout();
                    return null;
                }

                const res = await api.post<Project>(
                    "/taskservice/projects",
                    { ...data, createdBy: user.id, members: data.members ?? [] },
                    { headers: { Authorization: `Bearer ${token}` } }
                );

                setProjects(prev =>
                    prev.some(p => p.projectId === res.data.projectId) ? prev : [...prev, res.data]
                );

                return res.data;
            } catch (err) {
                throw new Error(handleError(err, "Failed to create project"));
            } finally {
                creatingRef.current = false;
            }
        },
        []
    );

    const deleteProject = useCallback(async (projectId: string): Promise<boolean> => {
        setLoading(true);
        setError("");
        try {
            const token = getToken();
            if (!token) {
                logout();
                return false;
            }

            await api.delete(`/taskservice/projects/${projectId}`, {
                headers: { Authorization: `Bearer ${token}` },
            });

            setProjects(prev => prev.filter(p => p.projectId !== projectId));
            return true;
        } catch (err) {
            throw new Error(handleError(err, "Failed to delete project"));
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchUsers = useCallback(async (): Promise<User[]> => {
        setLoading(true);
        setError("");
        try {
            const token = getToken();
            if (!token) {
                logout();
                return [];
            }

            const res = await api.get<ApiUser[]>("profile/all", {
                headers: { Authorization: `Bearer ${token}` },
            });

            const mappedUsers: User[] = (res.data ?? []).map(u => ({
                userId: u.userId != null ? String(u.userId) : "",
                username: u.username ?? "",
                name: u.fullName ?? u.name ?? "Unknown",
                email: u.email ?? "",
            }));

            setUsers(mappedUsers);
            return mappedUsers;
        } catch (err) {
            console.error("Error fetching users:", err);
            handleError(err, "Failed to fetch users");
            return [];
        } finally {
            setLoading(false);
        }
    }, []);

    return {
        projects,
        users,
        loading,
        error,
        fetchProjectsByUser,
        createProject,
        deleteProject,
        fetchUsers,
    };
}
