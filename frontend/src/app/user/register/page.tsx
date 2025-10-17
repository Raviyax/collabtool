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
import InputField from "@/components/auth/InputField";
import { useRegister } from "@/hooks/useRegister";

export default function RegisterPage() {
    const { form, loading, error, handleChange, handleSubmit } = useRegister();

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
            <div className="max-w-lg w-full bg-white rounded-2xl shadow-lg p-8 md:p-10">
                <h2 className="text-3xl font-bold text-center text-blue-600 mb-6">
                    Create Account 🚀
                </h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <InputField icon={<UserIcon className="w-5 h-5 text-blue-400" />} label="Username" name="username" value={form.username} onChange={handleChange} />
                    <InputField icon={<IdentificationIcon className="w-5 h-5 text-blue-400" />} label="Full Name" name="fullName" value={form.fullName} onChange={handleChange} />
                    <InputField icon={<AtSymbolIcon className="w-5 h-5 text-blue-400" />} label="Email" name="email" type="email" value={form.email} onChange={handleChange} />
                    <InputField icon={<LockClosedIcon className="w-5 h-5 text-blue-400" />} label="Password" name="password" type="password" value={form.password} onChange={handleChange} />
                    <InputField icon={<BuildingOffice2Icon className="w-5 h-5 text-blue-400" />} label="Department" name="department" value={form.department} onChange={handleChange} />
                    <InputField icon={<PencilIcon className="w-5 h-5 text-blue-400" />} label="Bio" name="bio" value={form.bio} onChange={handleChange} />

                    {error && <p className="text-red-500 text-sm text-center">{error}</p>}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 text-white font-semibold py-3 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
                    >
                        {loading ? "Registering..." : "Register"}
                    </button>
                </form>

                <p className="text-gray-600 text-sm mt-6 text-center">
                    Already have an account?{" "}
                    <Link href="/user/login" className="text-blue-600 font-medium hover:underline">
                        Login
                    </Link>
                </p>
            </div>
        </div>
    );
}
