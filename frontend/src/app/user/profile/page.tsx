"use client";

import UserLayout from "@/components/layout/UserLayout";
import InputField from "@/components/auth/InputField";
import { useProfile } from "@/hooks/useProfile";

export default function ProfilePage() {
    const { user, loading, editMode, setEditMode, form, handleChange, handleSave, saving, error } = useProfile();

    if (loading)
        return (
            <UserLayout>
                <div className="min-h-[300px] flex items-center justify-center">Loading...</div>
            </UserLayout>
        );

    if (!user)
        return (
            <UserLayout>
                <div className="min-h-[300px] flex items-center justify-center text-red-500">
                    User not found.
                </div>
            </UserLayout>
        );

    return (
        <UserLayout>
            <div className="min-h-screen bg-gray-50 flex justify-center">
                <div className="w-full max-w-3xl p-4 md:p-6">
                    <h1 className="text-3xl font-bold text-blue-600 mb-6 text-center md:text-left">Profile</h1>

                    {error && <p className="text-red-500 mb-4 text-center">{error}</p>}

                    <div className="bg-white rounded-2xl shadow-md p-6 space-y-4">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
                            <h2 className="text-xl font-semibold text-blue-600 mb-2 md:mb-0">Account Details</h2>
                            <button
                                className="bg-blue-600 text-white px-3 py-1 rounded-lg hover:bg-blue-700 transition mt-2 md:mt-0"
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
                                    className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 resize-none
                                     ${!editMode ? "bg-gray-100 text-gray-600" : "bg-white text-gray-800"}`}
                                    rows={4}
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

                    <div className="mt-6 text-gray-500 text-center md:text-left">
                        Joined at: {new Date(user.joinedAt).toLocaleDateString()} | Role: {user.role}
                    </div>
                </div>
            </div>
        </UserLayout>

    );
}
