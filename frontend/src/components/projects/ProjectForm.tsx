"use client";

import { useState, useEffect } from "react";

interface ProjectFormProps {
    submitLabel: string;
    onSubmit: (data: { name: string; description: string }) => void | Promise<void>;
    initialData?: { name: string; description: string };
    disabled?: boolean;
    submitting?: boolean;
}

export default function ProjectForm({
    submitLabel,
    onSubmit,
    initialData,
    disabled = false,
    submitting = false,
}: ProjectFormProps) {
    const [name, setName] = useState(initialData?.name || "");
    const [description, setDescription] = useState(initialData?.description || "");
    const [localSubmitting, setLocalSubmitting] = useState(false);

    useEffect(() => {
        if (initialData) {
            setName(initialData.name);
            setDescription(initialData.description);
        }
    }, [initialData]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (disabled || submitting || localSubmitting) return; // prevent double submit
        setLocalSubmitting(true);

        try {
            await onSubmit({ name, description });
        } finally {
            setLocalSubmitting(false);
        }
    };

    const isDisabled = disabled || submitting || localSubmitting;

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-gray-800 dark:text-gray-200 mb-1 font-medium">
                    Name
                </label>
                <input
                    type="text"
                    placeholder="Project name"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-blue-400
                               text-gray-900 placeholder-gray-400 dark:text-gray-100 dark:placeholder-gray-400
                               dark:bg-gray-700 dark:border-gray-600"
                    required
                    disabled={isDisabled}
                    autoFocus
                />
            </div>

            <div>
                <label className="block text-gray-800 dark:text-gray-200 mb-1 font-medium">
                    Description
                </label>
                <textarea
                    placeholder="Project description"
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-blue-400
                               text-gray-900 placeholder-gray-400 dark:text-gray-100 dark:placeholder-gray-400
                               dark:bg-gray-700 dark:border-gray-600"
                    disabled={isDisabled}
                />
            </div>

            <button
                type="submit"
                disabled={isDisabled}
                className={`w-full py-2 rounded font-medium transition-colors ${isDisabled
                        ? "bg-blue-400 cursor-not-allowed text-white"
                        : "bg-blue-600 hover:bg-blue-700 text-white"
                    }`}
            >
                {isDisabled ? "Creating..." : submitLabel}
            </button>
        </form>
    );
}
