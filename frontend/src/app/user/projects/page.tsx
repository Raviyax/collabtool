"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import UserLayout from "@/components/layout/UserLayout";
import { useProjects } from "@/hooks/useProjects";
import { getToken, logout } from "@/lib/auth";
import toast from "react-hot-toast";

export default function ProjectsPage() {
    const { projects, loading, error, fetchProjectsByUser, deleteProject, fetchUsers, users } = useProjects();
    const [userMap, setUserMap] = useState<Record<string, string>>({});

    useEffect(() => {
        const token = getToken();
        if (!token) {
            logout();
            return;
        }
        fetchProjectsByUser().catch(err => toast.error(err.message || "Failed to fetch projects"));
        fetchUsers();
    }, []);

    useEffect(() => {
        const map: Record<string, string> = {};
        users.forEach(u => {
            map[u.userId] = u.username;
        });
        setUserMap(map);
    }, [users]);

    const handleDelete = async (projectId: string) => {
        if (!confirm("Are you sure you want to delete this project?")) return;

        try {
            const success = await deleteProject(projectId);
            if (success) toast.success("Project deleted successfully!");
        } catch (err: unknown) {
            const message =
                err instanceof Error
                    ? err.message
                    : typeof err === "string"
                        ? err
                        : "Failed to delete project";
            toast.error(message);
        }
    };

    const uniqueProjects = projects.filter(
        (project, index, self) =>
            index ===
            self.findIndex(
                p => p.projectId === project.projectId || p.name === project.name
            )
    );

    return (
        <UserLayout>
            <div className="min-h-screen w-full bg-gray-50 p-6">
                <div className="max-w-7xl mx-auto">
                    <div className="flex justify-between items-center mb-6">
                        <h1 className="text-2xl font-semibold text-gray-800">Projects</h1>
                        <Link
                            href="/user/projects/create"
                            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition font-medium text-sm"
                        >
                            Create project
                        </Link>
                    </div>

                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4 text-sm">
                            {error}
                        </div>
                    )}

                    {loading ? (
                        <div className="bg-white rounded border border-gray-200 p-8 text-center">
                            <p className="text-gray-500">Loading projects...</p>
                        </div>
                    ) : uniqueProjects.length === 0 ? (
                        <div className="bg-white rounded border border-gray-200 p-12 text-center">
                            <p className="text-gray-600 mb-4">No projects found</p>
                            <Link
                                href="/user/projects/create"
                                className="inline-block bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition text-sm"
                            >
                                Create your first project
                            </Link>
                        </div>
                    ) : (
                        <div className="bg-white rounded border border-gray-200 overflow-hidden">
                            <table className="w-full">
                                <thead className="bg-gray-50 border-b border-gray-200">
                                    <tr>
                                        <th className="text-left px-6 py-3 text-xs font-medium text-gray-600 uppercase tracking-wider">Name</th>
                                        <th className="text-left px-6 py-3 text-xs font-medium text-gray-600 uppercase tracking-wider">Key</th>
                                        <th className="text-left px-6 py-3 text-xs font-medium text-gray-600 uppercase tracking-wider">Lead</th>
                                        <th className="text-left px-6 py-3 text-xs font-medium text-gray-600 uppercase tracking-wider">Members</th>
                                        <th className="text-right px-6 py-3 text-xs font-medium text-gray-600 uppercase tracking-wider">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {uniqueProjects.map(project => (
                                        <tr key={project.projectId} className="hover:bg-gray-50 transition">
                                            <td className="px-6 py-4">
                                                <Link href={`/user/projects/${project.projectId}`} className="block">
                                                    <div className="font-medium text-blue-600 hover:text-blue-800">{project.name}</div>
                                                    <div className="text-sm text-gray-500 mt-1">{project.description || "No description"}</div>
                                                </Link>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-600">
                                                {project.projectId.substring(0, 8).toUpperCase()}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-700">
                                                {userMap[project.createdBy] || project.createdBy || "Unknown"}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-600">
                                                {project.members?.length || 0}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Link
                                                        href={`/user/projects/${project.projectId}`}
                                                        className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                                                    >
                                                        View
                                                    </Link>
                                                    <button
                                                        onClick={() => handleDelete(project.projectId)}
                                                        className="text-red-600 hover:text-red-800 text-sm font-medium"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </UserLayout>
    );
}
