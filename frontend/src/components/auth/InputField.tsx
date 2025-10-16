import React from "react";

interface InputProps {
    label: string;
    type?: string;
    name: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    icon?: React.ReactNode;
}

export default function InputField({
    label,
    type = "text",
    name,
    value,
    onChange,
    icon,
}: InputProps) {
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
                    className={`w-full py-3 px-3 rounded-lg border border-gray-300 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400 ${icon ? "pl-10" : ""
                        }`}
                />
            </div>
        </div>
    );
}
