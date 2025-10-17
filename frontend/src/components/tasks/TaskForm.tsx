"use client";

import { useState } from "react";

export default function TaskForm({
  onSubmit,
  submitLabel,
  initialData,
}: {
  onSubmit: (data: { title: string; description: string; assignee: string }) => void;
  submitLabel: string;
  initialData?: { title: string; description: string; assignee: string };
}) {
  const [formData, setFormData] = useState({
    title: initialData?.title || "",
    description: initialData?.description || "",
    assignee: initialData?.assignee || "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block font-semibold text-gray-700">Title</label>
        <input
          type="text"
          name="title"
          value={formData.title}
          onChange={handleChange}
          className="w-full border border-gray-300 rounded-md p-2"
          required
        />
      </div>

      <div>
        <label className="block font-semibold text-gray-700">Description</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          className="w-full border border-gray-300 rounded-md p-2"
          rows={3}
        />
      </div>

      <div>
        <label className="block font-semibold text-gray-700">Assignee</label>
        <input
          type="text"
          name="assignee"
          value={formData.assignee}
          onChange={handleChange}
          className="w-full border border-gray-300 rounded-md p-2"
        />
      </div>

      <button
        type="submit"
        className="bg-blue-600 text-white w-full py-2 rounded-md hover:bg-blue-700 transition"
      >
        {submitLabel}
      </button>
    </form>
  );
}
