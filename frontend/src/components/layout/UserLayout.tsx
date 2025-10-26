"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { Toaster } from "react-hot-toast";
import {
    HomeIcon,
    UserCircleIcon,
    Cog6ToothIcon,
    ClipboardDocumentCheckIcon,
    UsersIcon,
    BellIcon,
    VideoCameraIcon,
    ArrowRightOnRectangleIcon,
} from "@heroicons/react/24/outline";
import { getToken, logout } from "@/lib/auth";
import api from "@/lib/api";

interface User {
    username: string;
    fullName: string;
    email: string;
    bio?: string;
    department?: string;
    joinedAt?: string;
}

export default function UserLayout({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [sidebarExpanded, setSidebarExpanded] = useState(false); // track sidebar state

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
            } catch {
                logout();
            }
        };

        fetchUser();
    }, []);

    return (
        <div className="flex min-h-screen bg-gray-100">
            {/* Sidebar */}
            <aside
                className={`transition-all duration-300 bg-blue-600 text-white flex flex-col
                            ${sidebarExpanded ? "w-64" : "w-20"}`}
                onMouseEnter={() => setSidebarExpanded(true)}
                onMouseLeave={() => setSidebarExpanded(false)}
            >
                {/* Brand */}
                <div className="flex items-center justify-center md:justify-start px-4 h-16 font-bold text-xl">
                    <span className={`${sidebarExpanded ? "opacity-100" : "opacity-0"} transition-all duration-300`}>
                        Team Collaboration Tool
                    </span>
                </div>

                {/* Navigation */}
                <nav className="flex-1 mt-4 flex flex-col gap-1">
                    <nav className="flex-1 mt-4 flex flex-col gap-1">
                        <SidebarItem icon={<HomeIcon className="w-6 h-6" />} label="Dashboard" href="/user/dashboard" expanded={sidebarExpanded} />
                        <SidebarItem icon={<UserCircleIcon className="w-6 h-6" />} label="Profile" href="/user/profile" expanded={sidebarExpanded} />
                        <SidebarItem icon={<ClipboardDocumentCheckIcon className="w-6 h-6" />} label="Projects" href="/user/projects" expanded={sidebarExpanded} />
                        <SidebarItem icon={<UsersIcon className="w-6 h-6" />} label="Collaboration" href="/collaboration" expanded={sidebarExpanded} />
                        <SidebarItem icon={<VideoCameraIcon className="w-6 h-6" />} label="Meetings" href="/meetings" expanded={sidebarExpanded} />
                        <SidebarItem icon={<BellIcon className="w-6 h-6" />} label="Notifications" href="/notifications" expanded={sidebarExpanded} />
                        <SidebarItem icon={<Cog6ToothIcon className="w-6 h-6" />} label="Settings" href="/settings" expanded={sidebarExpanded} />
                    </nav>

                </nav>
            </aside>

            {/* Main section */}
            <div className="flex-1 flex flex-col">
                <TopBar user={user} showBrand={!sidebarExpanded} />
                <main className="p-6 md:p-10 flex-1 overflow-y-auto">{children}</main>
            </div>

            <Toaster position="top-right" reverseOrder={false} />
        </div>
    );
}


function SidebarItem({ icon, label, href, expanded }: { icon: React.ReactNode; label: string; href: string; expanded: boolean }) {
    return (
        <Link
            href={href}
            className="flex items-center gap-3 px-4 py-3 hover:bg-blue-500 transition-all"
        >
            <div className="w-6 h-6">{icon}</div>
            <span className={`${expanded ? "inline-block" : "hidden group-hover:inline-block"} whitespace-nowrap`}>
                {label}
            </span>
        </Link>
    );
}


function TopBar({ user, showBrand }: { user: User | null; showBrand?: boolean }) {
    const [open, setOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <header className="h-16 bg-white shadow flex items-center px-6 relative w-full">
            {showBrand && <span className="font-bold text-xl text-blue-600">CollabTool</span>}

            <div className="ml-auto relative" ref={dropdownRef}>
                <button
                    onClick={() => setOpen(!open)}
                    className="flex items-center gap-2 px-3 py-1 rounded-lg hover:bg-gray-100 transition"
                >
                    <span className="text-gray-700">{user?.fullName}</span>
                    <UserCircleIcon className="w-8 h-8 text-gray-700" />
                </button>

                {open && (
                    <div className="absolute right-0 mt-2 w-40 bg-white border rounded-lg shadow-lg z-10">
                        <Link
                            href="/settings"
                            className="flex items-center gap-2 w-full text-left px-4 py-2 hover:bg-gray-100 text-gray-700"
                        >
                            <Cog6ToothIcon className="w-5 h-5" />
                            Settings
                        </Link>
                        <button
                            onClick={logout}
                            className="flex items-center gap-2 w-full text-left px-4 py-2 hover:bg-gray-100 text-gray-700"
                        >
                            <ArrowRightOnRectangleIcon className="w-5 h-5" />
                            Logout
                        </button>
                    </div>
                )}
            </div>
        </header>
    );
}


