"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getToken } from "@/lib/auth";

export default function HomePage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    setIsLoggedIn(!!getToken());
  }, []);

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <header className="border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-xl font-semibold text-blue-600">CollabTool</h1>
          <nav className="flex gap-3">
            {isLoggedIn ? (
              <Link
                href="/user/dashboard"
                className="px-4 py-2 text-sm font-medium bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/user/login"
                  className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900"
                >
                  Log in
                </Link>
                <Link
                  href="/user/register"
                  className="px-4 py-2 text-sm font-medium bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Sign up
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 text-center">
        <h2 className="text-4xl md:text-5xl font-semibold text-gray-900 mb-4">
          Team collaboration made simple
        </h2>
        <p className="text-lg text-gray-600 max-w-2xl mb-8">
          Manage projects, track tasks, and collaborate with your team in real-time.
          Everything you need in one place.
        </p>
        <div className="flex gap-3">
          <Link
            href="/user/register"
            className="px-6 py-3 bg-blue-600 text-white rounded font-medium hover:bg-blue-700"
          >
            Get started
          </Link>
          <Link
            href="/user/login"
            className="px-6 py-3 border border-gray-300 text-gray-700 rounded font-medium hover:bg-gray-50"
          >
            Log in
          </Link>
        </div>

        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl">
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Project Management</h3>
            <p className="text-sm text-gray-600">
              Organize work, set priorities, and track progress across all your projects.
            </p>
          </div>
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Real-time Collaboration</h3>
            <p className="text-sm text-gray-600">
              Work together seamlessly with instant updates and live meetings.
            </p>
          </div>
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Task Tracking</h3>
            <p className="text-sm text-gray-600">
              Keep everyone aligned with clear task assignments and status updates.
            </p>
          </div>
        </div>
      </main>

      <footer className="border-t border-gray-200 py-6 text-center text-sm text-gray-500">
        &copy; {new Date().getFullYear()} CollabTool. All rights reserved.
      </footer>
    </div>
  );
}
