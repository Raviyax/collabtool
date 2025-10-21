"use client";

import UserLayout from "@/components/layout/UserLayout";
import { useUser } from "@/hooks/useUser";
import Link from "next/link";

export default function DashboardPage() {
    const { user, loading, error } = useUser();

    if (loading)
        return (
            <UserLayout>
                <div className="min-h-[300px] flex items-center justify-center text-gray-500">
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
            {/* User Info */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white rounded-2xl shadow p-6 flex flex-col justify-center items-center text-center min-h-[120px]">
                    <h2 className="text-xl font-semibold text-gray-700">
                        {user?.fullName ? `Welcome back, ${user.fullName}!` : "Welcome back!"}
                    </h2>
                    <p className="text-gray-500 mt-1">{user?.email || "Email not available"}</p>
                    {user?.department && (
                        <p className="text-gray-400 mt-1">Department: {user.department}</p>
                    )}
                </div>

                {user?.bio && (
                    <div className="bg-white rounded-2xl shadow p-6 flex flex-col justify-center text-center min-h-[120px]">
                        <h3 className="text-lg font-semibold text-gray-700">Bio</h3>
                        <p className="text-gray-500 mt-2">{user.bio}</p>
                    </div>
                )}

                {user?.joinedAt && (
                    <div className="bg-white rounded-2xl shadow p-6 flex flex-col justify-center text-center min-h-[120px]">
                        <h3 className="text-lg font-semibold text-gray-700">Joined</h3>
                        <p className="text-gray-500 mt-2">
                            {new Date(user.joinedAt).toLocaleDateString()}
                        </p>
                    </div>
                )}
            </div>

            {/* Quick Actions */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    { label: "My Projects", href: "/user/projects" },
                    { label: "Collaboration", href: "/collaboration" },
                    { label: "Meetings", href: "/meetings" },
                    { label: "Notifications", href: "/notifications" },
                ].map((action) => (
                    <Link
                        key={action.label}
                        href={action.href}
                        className="bg-blue-600 text-white py-4 rounded-2xl text-center font-semibold hover:bg-blue-700 transition flex items-center justify-center shadow"
                    >
                        {action.label}
                    </Link>
                ))}
            </div>
        </UserLayout>
    );
}
