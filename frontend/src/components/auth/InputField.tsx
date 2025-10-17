import React from "react";

interface InputProps {
    label: string;
    type?: string;
    name: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
    icon?: React.ReactNode;
    disabled?: boolean;
    textarea?: boolean; 
}

export default function InputField({
    label,
    type = "text",
    name,
    value,
    onChange,
    icon,
    disabled = false,
    textarea = false,
}: InputProps) {
    const baseClasses =
        "w-full rounded-lg border border-gray-300 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400 " +
        (disabled ? "bg-gray-100 cursor-not-allowed" : "bg-white") +
        (icon ? " pl-10" : " pl-3");

    if (textarea) {
        return (
            <div className="mb-4">
                <label htmlFor={name} className="block text-gray-700 font-medium mb-1">
                    {label}
                </label>
                <textarea
                    id={name}
                    name={name}
                    value={value}
                    onChange={onChange}
                    disabled={disabled}
                    placeholder={label}
                    className={`${baseClasses} py-3 px-3 resize-none`}
                    rows={4}
                />
            </div>
        );
    }

    return (
        <div className="mb-4 relative">
            <label htmlFor={name} className="block text-gray-700 font-medium mb-1">
                {label}
            </label>
            <div className="relative">
                {icon && (
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                        {icon}
                    </div>
                )}
                <input
                    type={type}
                    name={name}
                    id={name}
                    value={value}
                    onChange={onChange}
                    placeholder={label}
                    disabled={disabled}
                    className={baseClasses + " py-3 px-3"}
                />
            </div>
        </div>
    );
}
