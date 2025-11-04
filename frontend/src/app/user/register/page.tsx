"use client";

import {
    UserIcon,
    IdentificationIcon,
    AtSymbolIcon,
    LockClosedIcon,
    BuildingOffice2Icon,
    PencilIcon,
} from "@heroicons/react/24/outline";
import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import InputField from "@/components/auth/InputField";
import { useRegister } from "@/hooks/useRegister";
import { getToken } from "@/lib/auth";

export default function RegisterPage() {
    const { form, loading, error, handleChange, handleSubmit } = useRegister();
    const router = useRouter();

    useEffect(() => {
        if (getToken()) {
            router.push("/user/dashboard");
        }
    }, [router]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-8">
            <div className="max-w-lg w-full bg-white rounded border border-gray-200 shadow-sm p-8">
                <div className="text-center mb-8">
                    <h1 className="text-2xl font-semibold text-gray-900 mb-2">Create your account</h1>
                    <p className="text-sm text-gray-600">Sign up to get started with CollabTool</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <InputField
                        icon={<UserIcon className="w-5 h-5 text-gray-400" />}
                        label="Username"
                        name="username"
                        value={form.username}
                        onChange={handleChange}
                    />
                    <InputField
                        icon={<IdentificationIcon className="w-5 h-5 text-gray-400" />}
                        label="Full Name"
                        name="fullName"
                        value={form.fullName}
                        onChange={handleChange}
                    />
                    <InputField
                        icon={<AtSymbolIcon className="w-5 h-5 text-gray-400" />}
                        label="Email"
                        name="email"
                        type="email"
                        value={form.email}
                        onChange={handleChange}
                    />
                    <InputField
                        icon={<LockClosedIcon className="w-5 h-5 text-gray-400" />}
                        label="Password"
                        name="password"
                        type="password"
                        value={form.password}
                        onChange={handleChange}
                    />
                    <InputField
                        icon={<BuildingOffice2Icon className="w-5 h-5 text-gray-400" />}
                        label="Department"
                        name="department"
                        value={form.department}
                        onChange={handleChange}
                    />
                    <InputField
                        icon={<PencilIcon className="w-5 h-5 text-gray-400" />}
                        label="Bio"
                        name="bio"
                        value={form.bio}
                        onChange={handleChange}
                    />

                    {error && <p className="text-red-600 text-sm">{error}</p>}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition text-sm font-medium disabled:opacity-50"
                    >
                        {loading ? "Creating account..." : "Sign up"}
                    </button>
                </form>

                <p className="text-gray-600 text-sm mt-6 text-center">
                    Already have an account?{" "}
                    <Link href="/user/login" className="text-blue-600 hover:underline font-medium">
                        Log in
                    </Link>
                </p>
            </div>
        </div>
    );
}
