"use client";

import UserLayout from "@/components/layout/UserLayout";
import { useUser } from "@/hooks/useUser";
import Link from "next/link";

export default function DashboardPage() {
    const { user, loading, error } = useUser();

    if (loading)
        return (
            <UserLayout>
                <div className="min-h-[300px] flex items-center justify-center">
                    Loading...
                </div>
            </UserLayout>
        );

    if (error)
        return (
            <UserLayout>
                <div className="min-h-[300px] flex items-center justify-center text-red-500">
                    {error}
                </div>
            </UserLayout>
        );

    return (
        <UserLayout>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Welcome */}
                <div className="bg-white rounded-2xl shadow p-6 text-center">
                    <h2 className="text-xl font-semibold text-gray-700">
                        {user?.fullName ? `Welcome back, ${user.fullName}!` : "Welcome back!"}
                    </h2>
                    <p className="text-gray-500 mt-1">{user?.email || "Email not available"}</p>
                    {user?.department && (
                        <p className="text-gray-400 mt-1">Department: {user.department}</p>
                    )}
                </div>

                {/* Bio */}
                <div className="bg-white rounded-2xl shadow p-6">
                    <h3 className="text-lg font-semibold text-gray-700">Bio</h3>
                    <p className="text-gray-500 mt-2">{user?.bio || "No bio added yet."}</p>
                </div>

                {/* Joined */}
                <div className="bg-white rounded-2xl shadow p-6">
                    <h3 className="text-lg font-semibold text-gray-700">Joined</h3>
                    <p className="text-gray-500 mt-2">
                        {user?.joinedAt ? new Date(user.joinedAt).toLocaleDateString() : "--"}
                    </p>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                <Link
                    href="/projects"
                    className="bg-blue-600 text-white py-3 rounded-lg text-center font-semibold hover:bg-blue-700 transition"
                >
                    My Projects
                </Link>
                <Link
                    href="/collaboration"
                    className="bg-blue-600 text-white py-3 rounded-lg text-center font-semibold hover:bg-blue-700 transition"
                >
                    Collaboration
                </Link>
                <Link
                    href="/settings"
                    className="bg-blue-600 text-white py-3 rounded-lg text-center font-semibold hover:bg-blue-700 transition"
                >
                    Settings
                </Link>
            </div>
        </UserLayout>
    );
}
