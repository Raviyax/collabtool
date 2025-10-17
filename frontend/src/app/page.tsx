"use client";

import Link from "next/link";

export default function HomePage() {
    return (
        <div className="min-h-screen bg-gray-50 text-gray-900 flex flex-col">
            {/* Hero Section */}
            <header className="flex justify-between items-center px-8 py-6 bg-white shadow-md">
                <h1 className="text-2xl font-bold text-blue-600">Team Collaboration Tool</h1>
                <nav className="space-x-4">
                    <Link
                        href="/login"
                        className="px-4 py-2 rounded-md border border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white transition"
                    >
                        Login
                    </Link>
                    <Link
                        href="/register"
                        className="px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700 transition"
                    >
                        Sign Up
                    </Link>
                </nav>
            </header>

            <main className="flex-grow flex flex-col items-center justify-center text-center px-4 md:px-16">
                <h2 className="text-4xl md:text-5xl font-extrabold mb-6">
                    Collaborate Seamlessly <span className="text-blue-600">with Your Team</span>
                </h2>
                <p className="text-gray-700 max-w-2xl mb-10">
                    Share files, manage tasks, and communicate in real-time. CollabTool makes teamwork
                    simple, fast, and enjoyable. Your projects, all in one place.
                </p>
                <div className="flex space-x-4">
                    <Link
                        href="/user/register"
                        className="px-6 py-3 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 transition"
                    >
                        Get Started
                    </Link>
                    <Link
                        href="/user/login"
                        className="px-6 py-3 rounded-lg border border-blue-600 text-blue-600 font-semibold hover:bg-blue-600 hover:text-white transition"
                    >
                        Login
                    </Link>
                </div>

                {/* Features */}
                <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-10">
                    <FeatureCard
                        title="Real-Time Collaboration"
                        description="Work together on projects and tasks simultaneously without confusion."
                    />
                    <FeatureCard
                        title="File Sharing"
                        description="Easily upload, share, and manage files with your team securely."
                    />
                    <FeatureCard
                        title="Task Management"
                        description="Organize your work, set deadlines, and track progress effortlessly."
                    />
                </div>
            </main>

            <footer className="bg-white py-6 text-center text-gray-500 shadow-inner">
                &copy; {new Date().getFullYear()} Team Collaboration Tool. All rights reserved.
            </footer>
        </div>
    );
}

function FeatureCard({ title, description }: { title: string; description: string }) {
    return (
        <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl transition transform">
            <h3 className="text-xl font-bold mb-2 text-blue-600">{title}</h3>
            <p className="text-gray-700">{description}</p>
        </div>
    );
}
