"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { Toaster } from "react-hot-toast";
import {
  HomeIcon,
  UserCircleIcon,
  Cog6ToothIcon,
  ClipboardDocumentCheckIcon,
  BellIcon,
  VideoCameraIcon,
  ArrowRightOnRectangleIcon,
  ClipboardDocumentListIcon,
  Bars3Icon,
  MagnifyingGlassIcon,
  QuestionMarkCircleIcon,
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

export default function UserLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<User | null>(null);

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
    <div className="flex flex-col min-h-screen bg-white">
      <TopBar user={user} />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 bg-gray-50">{children}</main>
      </div>
      <Toaster position="top-right" reverseOrder={false} />
    </div>
  );
}

function Sidebar() {
  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
      <nav className="flex-1 py-4">
        <SidebarItem
          icon={<HomeIcon className="w-5 h-5" />}
          label="Dashboard"
          href="/user/dashboard"
        />
        <SidebarItem
          icon={<ClipboardDocumentCheckIcon className="w-5 h-5" />}
          label="Projects"
          href="/user/projects"
        />
      </nav>
    </aside>
  );
}

function SidebarItem({
  icon,
  label,
  href,
}: {
  icon: React.ReactNode;
  label: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 px-4 py-2 text-gray-700 hover:bg-gray-100 transition text-sm font-medium"
    >
      {icon}
      <span>{label}</span>
    </Link>
  );
}

function TopBar({ user }: { user: User | null }) {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="h-14 bg-white border-b border-gray-200 flex items-center px-4 gap-4">
      <div className="flex items-center gap-2">
        <Bars3Icon className="w-6 h-6 text-gray-600" />
        <Link
          href="/user/dashboard"
          className="font-bold text-lg text-blue-600"
        >
          CollabTool
        </Link>
      </div>

      <div className="flex-1 max-w-md">
        <div className="relative">
          <MagnifyingGlassIcon className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search..."
            className="w-full pl-10 pr-4 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>

      <div className="ml-auto flex items-center gap-3">
        <button className="p-2 hover:bg-gray-100 rounded">
          <QuestionMarkCircleIcon className="w-5 h-5 text-gray-600" />
        </button>
        <button className="p-2 hover:bg-gray-100 rounded">
          <BellIcon className="w-5 h-5 text-gray-600" />
        </button>

        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setOpen(!open)}
            className="flex items-center gap-2 p-1.5 rounded hover:bg-gray-100"
          >
            <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
              {user?.fullName?.charAt(0) || "U"}
            </div>
          </button>

          {open && (
            <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded shadow-lg z-50">
              <div className="px-4 py-3 border-b border-gray-200">
                <p className="text-sm font-medium text-gray-900">
                  {user?.fullName}
                </p>
                <p className="text-xs text-gray-500">{user?.email}</p>
              </div>
              <Link
                href="/user/profile"
                className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
              >
                <UserCircleIcon className="w-4 h-4" />
                Profile
              </Link>
              <Link
                href="/settings"
                className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
              >
                <Cog6ToothIcon className="w-4 h-4" />
                Settings
              </Link>
              <button
                onClick={logout}
                className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 border-t border-gray-200"
              >
                <ArrowRightOnRectangleIcon className="w-4 h-4" />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
