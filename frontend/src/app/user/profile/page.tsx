"use client";

import UserLayout from "@/components/layout/UserLayout";
import InputField from "@/components/auth/InputField";
import { useProfile } from "@/hooks/useProfile";

export default function ProfilePage() {
    const { user, loading, editMode, setEditMode, form, handleChange, handleSave, saving, error } = useProfile();

    if (loading)
        return (
            <UserLayout>
                <div className="flex items-center justify-center p-8">
                    <p className="text-gray-500">Loading...</p>
                </div>
            </UserLayout>
        );

    if (!user)
        return (
            <UserLayout>
                <div className="flex items-center justify-center p-8">
                    <p className="text-red-600">User not found</p>
                </div>
            </UserLayout>
        );

    return (
        <UserLayout>
            <div className="p-6">
                <div className="max-w-3xl mx-auto">
                    <div className="flex justify-between items-center mb-6">
                        <h1 className="text-2xl font-semibold text-gray-800">Profile</h1>
                        <button
                            onClick={() => setEditMode(!editMode)}
                            className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                        >
                            {editMode ? "Cancel" : "Edit"}
                        </button>
                    </div>

                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4 text-sm">
                            {error}
                        </div>
                    )}

                    <div className="bg-white rounded border border-gray-200 p-6 space-y-4">
                        <InputField
                            label="Username"
                            name="username"
                            value={user.username}
                            onChange={() => {}}
                            type="text"
                            disabled
                        />
                        <InputField
                            label="Email"
                            name="email"
                            value={user.email}
                            onChange={() => {}}
                            type="email"
                            disabled
                        />
                        <InputField
                            label="Full Name"
                            name="fullName"
                            value={form.fullName}
                            onChange={handleChange}
                            type="text"
                            disabled={!editMode}
                        />
                        <InputField
                            label="Department"
                            name="department"
                            value={form.department}
                            onChange={handleChange}
                            type="text"
                            disabled={!editMode}
                        />
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
                            <textarea
                                name="bio"
                                value={form.bio}
                                onChange={handleChange}
                                disabled={!editMode}
                                className={`w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500 resize-none ${
                                    !editMode ? "bg-gray-50 text-gray-600" : "bg-white text-gray-900"
                                }`}
                                rows={4}
                            />
                        </div>

                        {editMode && (
                            <button
                                onClick={handleSave}
                                disabled={saving}
                                className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition text-sm font-medium disabled:opacity-50"
                            >
                                {saving ? "Saving..." : "Save Changes"}
                            </button>
                        )}
                    </div>

                    <div className="mt-4 text-sm text-gray-500">
                        Joined: {new Date(user.joinedAt).toLocaleDateString()}
                    </div>
                </div>
            </div>
        </UserLayout>
    );
}
