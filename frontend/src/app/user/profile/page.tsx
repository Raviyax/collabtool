"use client";

import InputField from "@/components/auth/InputField";
import { useProfile } from "@/hooks/useProfile";

export default function ProfilePage() {
    const { user, loading, editMode, setEditMode, form, handleChange, handleSave, saving, error } = useProfile();

    if (loading) return <p className="text-center mt-10">Loading...</p>;
    if (!user) return <p className="text-center mt-10 text-red-500">User not found.</p>;

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-3xl mx-auto p-6 md:p-10">
                <h1 className="text-3xl font-bold text-blue-600 mb-6">Profile</h1>

                {error && <p className="text-red-500 mb-4">{error}</p>}

                <div className="bg-white rounded-2xl shadow-md p-6 space-y-4">
                    <div className="flex justify-between items-center">
                        <h2 className="text-xl font-semibold text-blue-600">Account Details</h2>
                        <button
                            className="bg-blue-600 text-white px-3 py-1 rounded-lg hover:bg-blue-700 transition"
                            onClick={() => setEditMode(!editMode)}
                        >
                            {editMode ? "Cancel" : "Edit"}
                        </button>
                    </div>

                    <div className="space-y-4">
                        <InputField label="Username" name="username" value={user.username} onChange={() => { }} type="text" disabled />
                        <InputField label="Email" name="email" value={user.email} onChange={() => { }} type="email" disabled />
                        <InputField label="Full Name" name="fullName" value={form.fullName} onChange={handleChange} type="text" disabled={!editMode} />
                        <InputField label="Department" name="department" value={form.department} onChange={handleChange} type="text" disabled={!editMode} />
                        <div>
                            <label className="block text-gray-700 font-medium mb-1">Bio</label>
                            <textarea
                                name="bio"
                                value={form.bio}
                                onChange={handleChange}
                                disabled={!editMode}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400"
                            />
                        </div>
                    </div>

                    {editMode && (
                        <button
                            className="bg-blue-600 text-white font-semibold py-3 rounded-lg w-full hover:bg-blue-700 transition"
                            onClick={handleSave}
                            disabled={saving}
                        >
                            {saving ? "Saving..." : "Save Changes"}
                        </button>
                    )}
                </div>

                <div className="mt-6 text-gray-500">
                    Joined at: {new Date(user.joinedAt).toLocaleDateString()} | Role: {user.role}
                </div>
            </div>
        </div>
    );
}
