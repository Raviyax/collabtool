"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AtSymbolIcon, LockClosedIcon } from "@heroicons/react/24/outline";
import Link from "next/link";
import api from "@/lib/api";
import { saveTokens } from "@/lib/auth";
import { AxiosError } from "axios";
import InputField from "@/components/auth/InputField";

interface LoginForm {
    email: string;
    password: string;
}

interface ApiError {
    message: string;
}

export default function LoginPage() {
    const router = useRouter();
    const [form, setForm] = useState<LoginForm>({ email: "", password: "" });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const res = await api.post<{ token: string; refreshToken: string }>(
                "/auth/login",
                form
            );
            saveTokens(res.data.token, res.data.refreshToken);
            router.push("/user/dashboard");
        } catch (err) {
            const axiosError = err as AxiosError<ApiError>;
            setError(axiosError.response?.data?.message || "Login failed.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
            <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8 md:p-10">
                <h2 className="text-3xl font-bold text-center text-blue-600 mb-6">
                    Welcome Back 👋
                </h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <InputField
                        icon={<AtSymbolIcon className="w-5 h-5 text-blue-400" />}
                        label="Email"
                        name="email"
                        type="email"
                        value={form.email}
                        onChange={handleChange}
                    />
                    <InputField
                        icon={<LockClosedIcon className="w-5 h-5 text-blue-400" />}
                        label="Password"
                        name="password"
                        type="password"
                        value={form.password}
                        onChange={handleChange}
                    />

                    {error && <p className="text-red-500 text-sm text-center">{error}</p>}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 text-white font-semibold py-3 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
                    >
                        {loading ? "Logging in..." : "Login"}
                    </button>
                </form>

                <p className="text-gray-600 text-sm mt-6 text-center">
                    Don’t have an account?{" "}
                    <Link
                        href="/user/register"
                        className="text-blue-600 font-medium hover:underline"
                    >
                        Sign up
                    </Link>
                </p>
            </div>
        </div>
    );
}
