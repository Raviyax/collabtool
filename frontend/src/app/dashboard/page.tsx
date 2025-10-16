"use client";
import { getToken } from "@/lib/auth";

export default function DashboardPage() {
    const token = getToken();
    return (
        <div className="flex h-screen items-center justify-center bg-gray-900 text-white">
            <div className="text-center">
                <h1 className="text-3xl font-bold">Welcome to Dashboard</h1>
                <p className="mt-2 text-gray-400">{token ? "Token found ✅" : "No token ❌"}</p>
            </div>
        </div>
    );
}
