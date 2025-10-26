"use client";

import { useRouter } from "next/navigation";
import UserLayout from "@/components/layout/UserLayout";
import ProjectForm from "@/components/projects/ProjectForm";

export default function CreateProjectPage() {
    const router = useRouter();

    const handleCreate = (data: { name: string; description: string }) => {
        console.log("Create project:", data);
        router.push("/projects");
    };

    return (
        <UserLayout>
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-blue-100 px-4">
                <div className="w-full max-w-xl bg-white shadow-2xl rounded-2xl p-10 border border-blue-100">
                    <h2 className="text-4xl font-extrabold mb-8 text-center text-blue-700 tracking-tight">
                        Create a New Project
                    </h2>

                    <div className="bg-gradient-to-r from-blue-50 to-white rounded-xl p-6 shadow-inner">
                        <ProjectForm submitLabel="Create" onSubmit={handleCreate} />
                    </div>
                </div>
            </div>
        </UserLayout>
    );
}
