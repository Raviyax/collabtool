"use client";

import { useEffect } from "react";
import Link from "next/link";
import UserLayout from "@/components/layout/UserLayout";
import { useProjects } from "@/hooks/useProjects";
import { getToken, logout } from "@/lib/auth";
import toast from "react-hot-toast";

export default function ProjectsPage() {
    const { projects, loading, error, fetchProjectsByUser, deleteProject } = useProjects();

    useEffect(() => {
        const token = getToken();
        if (!token) {
            logout();
            return;
        }
        fetchProjectsByUser().catch(err => toast.error(err.message || "Failed to fetch projects"));
    }, []);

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
            <div className="min-h-screen w-full bg-gradient-to-br from-blue-50 via-white to-blue-100 p-8">
                <div className="flex flex-col sm:flex-row justify-between items-center mb-10 space-y-4 sm:space-y-0">
                    <h1 className="text-4xl font-extrabold text-blue-700 tracking-tight">Projects</h1>
                    <Link
                        href="/user/projects/create"
                        className="bg-blue-600 text-white px-6 py-3 rounded-lg shadow hover:bg-blue-700 hover:shadow-md transition-all font-semibold"
                    >
                        + New Project
                    </Link>
                </div>

                {error && (
                    <div className="bg-red-100 text-red-700 px-4 py-3 rounded-lg mb-6">
                        ⚠️ {error}
                    </div>
                )}

                {loading ? (
                    <p className="text-gray-500 text-lg">Loading projects...</p>
                ) : uniqueProjects.length === 0 ? (
                    <div className="text-center mt-20">
                        <p className="text-gray-600 text-lg mb-4">
                            You don’t have any projects yet.
                        </p>
                        <Link
                            href="/user/projects/create"
                            className="bg-blue-600 text-white px-5 py-3 rounded-lg shadow hover:bg-blue-700 transition font-medium"
                        >
                            Create Your First Project
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                        {uniqueProjects.map(project => (
                            <div
                                key={project.projectId}
                                className="bg-white border border-blue-100 rounded-2xl p-6 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-200"
                            >
                                <Link href={`/user/projects/${project.projectId}`}>
                                    <h2 className="text-2xl font-bold text-blue-700 mb-2 hover:underline">
                                        {project.name}
                                    </h2>
                                    <p className="text-gray-600 mb-4">
                                        {project.description || "No description provided."}
                                    </p>
                                </Link>

                                <div className="flex justify-between items-center mt-4 text-sm text-gray-500">
                                    <span>👤 {project.createdBy || "Unknown"}</span>
                                    <span>
                                        👥 {project.members?.length || 0}{" "}
                                        {project.members?.length === 1 ? "member" : "members"}
                                    </span>
                                </div>

                                <div className="flex justify-end mt-4 gap-2">
                                    <Link
                                        href={`/user/projects/${project.projectId}`}
                                        className="bg-blue-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-600 transition"
                                    >
                                        👁 View
                                    </Link>
                                    <button
                                        onClick={() => handleDelete(project.projectId)}
                                        className="bg-red-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-red-600 transition"
                                    >
                                        🗑 Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </UserLayout>
    );
}
