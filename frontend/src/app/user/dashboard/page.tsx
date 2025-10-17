"use client";

import { useEffect, useState } from "react";
import { getToken, logout } from "@/lib/auth";
import Link from "next/link";
import api from "@/lib/api";

interface User {
    username: string;
    fullName: string;
    email: string;
    bio?: string;
    department?: string;
    joinedAt?: string;
}

export default function DashboardPage() {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const token = getToken();
        if (!token) {
            logout();
            return;
        }

        const fetchUser = async () => {
            try {
                const res = await api.get<User>("/auth/me", {
                    headers: { Authorization: `Bearer ${token}` },
                });
                setUser(res.data);
            } catch (err) {
                console.error("Failed to fetch user:", err);
                setError("Failed to load profile. Please log in again.");
            } finally {
                setLoading(false);
            }
        };

        fetchUser();
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <p className="text-blue-600 font-semibold text-lg">Loading dashboard...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
                <p className="text-red-500 font-medium">{error}</p>
                <button
                    onClick={logout}
                    className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
                >
                    Go to Login
                </button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Navbar */}
            <nav className="bg-blue-600 text-white px-6 py-4 flex justify-between items-center shadow-md">
                <div className="text-2xl font-bold tracking-tight">Team Collaboration Tool</div>
                <ul className="flex space-x-6 items-center">
                    <li><Link href="/dashboard" className="hover:text-gray-200">Dashboard</Link></li>
                    <li><Link href="/profile" className="hover:text-gray-200">Profile</Link></li>
                    <li><Link href="/settings" className="hover:text-gray-200">Settings</Link></li>
                    <li>
                        <button
                            onClick={logout}
                            className="bg-white text-blue-600 px-3 py-1.5 rounded-lg font-semibold hover:bg-gray-100"
                        >
                            Logout
                        </button>
                    </li>
                </ul>
            </nav>

            {/* Dashboard content */}
            <main className="p-6 md:p-10">
                <div className="max-w-5xl mx-auto space-y-6">
                    {/* Welcome Card */}
                    <div className="bg-white rounded-2xl shadow-md p-6 text-center border border-blue-100">
                        <h1 className="text-3xl font-bold text-blue-600">
                            Welcome back, {user?.fullName || user?.username} 👋
                        </h1>
                        <p className="text-gray-600 mt-1">{user?.email}</p>
                        {user?.department && (
                            <p className="text-gray-500 mt-1">Department: {user.department}</p>
                        )}
                    </div>

                    {/* Info Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-blue-50 border-l-4 border-blue-600 rounded-lg p-4 shadow-sm">
                            <h3 className="text-blue-600 font-semibold">Bio</h3>
                            <p className="text-gray-700 mt-1">{user?.bio || "No bio added yet."}</p>
                        </div>
                        <div className="bg-blue-50 border-l-4 border-blue-600 rounded-lg p-4 shadow-sm">
                            <h3 className="text-blue-600 font-semibold">Role</h3>
                            <p className="text-gray-700 mt-1">User</p>
                        </div>
                        <div className="bg-blue-50 border-l-4 border-blue-600 rounded-lg p-4 shadow-sm">
                            <h3 className="text-blue-600 font-semibold">Joined</h3>
                            <p className="text-gray-700 mt-1">
                                {user?.joinedAt
                                    ? new Date(user.joinedAt).toLocaleDateString()
                                    : "Unknown"}
                            </p>
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Link
                            href="/profile/edit"
                            className="bg-blue-600 text-white py-3 rounded-lg text-center font-semibold hover:bg-blue-700 transition"
                        >
                            Edit Profile
                        </Link>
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
                    </div>
                </div>
            </main>
        </div>
    );
}
