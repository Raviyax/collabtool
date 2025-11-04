"use client";

import UserLayout from "@/components/layout/UserLayout";
import { useUser } from "@/hooks/useUser";
import Link from "next/link";

export default function DashboardPage() {
    const { user, loading, error } = useUser();

    if (loading)
        return (
            <UserLayout>
                <div className="flex items-center justify-center p-8">
                    <p className="text-gray-500">Loading...</p>
                </div>
            </UserLayout>
        );

    if (error)
        return (
            <UserLayout>
                <div className="flex items-center justify-center p-8">
                    <p className="text-red-600">{error}</p>
                </div>
            </UserLayout>
        );

    return (
        <UserLayout>
            <div className="p-6">
                <div className="max-w-7xl mx-auto">
                    <h1 className="text-2xl font-semibold text-gray-800 mb-6">Dashboard</h1>

                    <div className="bg-white rounded border border-gray-200 p-6 mb-6">
                        <h2 className="text-lg font-medium text-gray-900 mb-2">
                            Welcome back, {user?.fullName || "User"}!
                        </h2>
                        <p className="text-sm text-gray-600">{user?.email}</p>
                        {user?.department && (
                            <p className="text-sm text-gray-500 mt-1">{user.department}</p>
                        )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <Link
                            href="/user/projects"
                            className="bg-white border border-gray-200 rounded p-4 hover:border-blue-500 hover:shadow-sm transition"
                        >
                            <h3 className="text-sm font-medium text-gray-700">Projects</h3>
                            <p className="text-xs text-gray-500 mt-1">View and manage projects</p>
                        </Link>
                        <Link
                            href="/user/tasks"
                            className="bg-white border border-gray-200 rounded p-4 hover:border-blue-500 hover:shadow-sm transition"
                        >
                            <h3 className="text-sm font-medium text-gray-700">Tasks</h3>
                            <p className="text-xs text-gray-500 mt-1">Track your tasks</p>
                        </Link>
                        <Link
                            href="/meetings"
                            className="bg-white border border-gray-200 rounded p-4 hover:border-blue-500 hover:shadow-sm transition"
                        >
                            <h3 className="text-sm font-medium text-gray-700">Meetings</h3>
                            <p className="text-xs text-gray-500 mt-1">Join or start meetings</p>
                        </Link>
                        <Link
                            href="/notifications"
                            className="bg-white border border-gray-200 rounded p-4 hover:border-blue-500 hover:shadow-sm transition"
                        >
                            <h3 className="text-sm font-medium text-gray-700">Notifications</h3>
                            <p className="text-xs text-gray-500 mt-1">View notifications</p>
                        </Link>
                    </div>
                </div>
            </div>
        </UserLayout>
    );
}
