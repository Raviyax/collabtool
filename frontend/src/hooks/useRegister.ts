"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { saveTokens } from "@/lib/auth";
import { AxiosError } from "axios";

interface RegisterForm {
    username: string;
    fullName: string;
    email: string;
    password: string;
    department: string;
    bio: string;
}

interface ApiError {
    message: string;
}

export function useRegister() {
    const router = useRouter();
    const [form, setForm] = useState<RegisterForm>({
        username: "",
        fullName: "",
        email: "",
        password: "",
        department: "",
        bio: "",
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const res = await api.post<{ token: string; refreshToken: string }>("/auth/register", form);
            saveTokens(res.data.token, res.data.refreshToken);
            router.push("/user/dashboard");
        } catch (err) {
            const axiosError = err as AxiosError<ApiError>;
            setError(axiosError.response?.data?.message || "Registration failed.");
        } finally {
            setLoading(false);
        }
    };

    return { form, loading, error, handleChange, handleSubmit };
}
