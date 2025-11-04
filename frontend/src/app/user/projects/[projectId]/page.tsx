"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation"; // Import useRouter for redirection
import Link from "next/link";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import UserLayout from "@/components/layout/UserLayout";
import { useProjects, Project } from "@/hooks/useProjects";

type LocalProject = Project & { activeMeeting?: any };

export default function ProjectViewPage() {
  const { projectId } = useParams();
  const router = useRouter();
  const { fetchProjectsByUser, startOrJoinMeeting, loading } = useProjects();
  const [project, setProject] = useState<LocalProject | null>(null);
  const [error, setError] = useState("");
  const [isMeetingLoading, setIsMeetingLoading] = useState(false);

  useEffect(() => {
    let mounted = true;

    interface ApiMember {
      userId?: string;
      username?: string;
      email?: string;
    }

    interface ApiProject {
      projectId: string;
      name: string;
      description?: string;
      createdBy: string;
      members: (ApiMember | string)[];
      activeMeeting?: any;
    }

    const loadProject = async () => {
      if (!projectId) return;

      try {
        const allProjects: ApiProject[] = (await fetchProjectsByUser()) || [];

        const normalizedProjects: LocalProject[] = allProjects.map((p) => ({
          ...p,
          members: (p.members || []).map((m): Project["members"][number] =>
            typeof m === "string"
              ? {
                  userId: m,
                  username: m.includes("@") ? m.split("@")[0] : m,
                  email: m,
                }
              : {
                  userId: m.userId ?? m.email ?? "unknown",
                  username:
                    m.username ??
                    (m.email ? m.email.split("@")[0] : m.userId ?? "unknown"),
                  email: m.email ?? "",
                }
          ),
          activeMeeting: p.activeMeeting,
        }));

        const foundProject = normalizedProjects.find(
          (p) => p.projectId === projectId
        );

        if (mounted) {
          if (!foundProject) setError("Project not found");
          else setProject(foundProject);
        }
      } catch {
        if (mounted) {
          setError("Failed to load project");
          toast.error("Failed to load project");
        }
      }
    };

    loadProject();
    return () => {
      mounted = false;
    };
  }, [projectId, fetchProjectsByUser]);

  const handleStartOrJoinMeeting = async () => {
    if (!project) return;

    setIsMeetingLoading(true);
    const toastId = toast.loading(
      project.activeMeeting ? "Joining meeting..." : "Starting meeting..."
    );

    try {
      const joinInfo = await startOrJoinMeeting(project.projectId);
      if (joinInfo) {
        toast.success("Successfully joined meeting!", { id: toastId });
        sessionStorage.setItem("chimeMeetingInfo", JSON.stringify(joinInfo));
        router.push(`/meeting/${project.projectId}`);
      } else {
        throw new Error("Failed to get meeting information.");
      }
    } catch (err) {
      toast.error("Could not start or join the meeting.", { id: toastId });
      console.error(err);
    } finally {
      setIsMeetingLoading(false);
    }
  };

  if (loading) {
    return (
      <UserLayout>
        <div className="min-h-screen flex items-center justify-center text-gray-600 text-lg">
          Loading project details...
        </div>
      </UserLayout>
    );
  }

  if (error || !project) {
    return (
      <UserLayout>
        <div className="min-h-screen flex items-center justify-center text-red-600 text-lg">
          {error || "Project not found."}
        </div>
      </UserLayout>
    );
  }

  const handleAddTaskClick = () => {
    localStorage.setItem("projectMembers", JSON.stringify(project.members));
  };

  return (
    <UserLayout>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100 py-10 px-6 sm:px-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-5xl mx-auto mb-10 text-center"
        >
          <h1 className="text-4xl sm:text-5xl font-extrabold text-blue-700 mb-2 tracking-tight">
            {project.name}
          </h1>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            {project.description || "No description provided."}
          </p>
        </motion.div>

        {/* Details Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="max-w-4xl mx-auto bg-white rounded-2xl shadow-xl border border-blue-100 p-8"
        >
          <div className="grid sm:grid-cols-2 gap-8">
            <div>
              <h2 className="text-2xl font-semibold text-blue-700 mb-3">
                📅 Project Details
              </h2>
              <p className="text-gray-700 mb-2">
                <span className="font-medium text-blue-600">Project Name:</span>{" "}
                {project.name}
              </p>
              <p className="text-gray-700">
                <span className="font-medium text-blue-600">Created By:</span>{" "}
                {project.createdBy || "Unknown"}
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-semibold text-blue-700 mb-3">
                👥 Members
              </h2>
              {project.members?.length > 0 ? (
                <ul className="space-y-1 text-gray-700 list-disc list-inside">
                  {project.members.map((m) => (
                    <li key={m.userId}>{m.username}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-500">No members yet.</p>
              )}
            </div>
          </div>

          {/* Buttons */}
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <button
              onClick={handleStartOrJoinMeeting}
              disabled={isMeetingLoading}
              className="bg-purple-600 hover:bg-purple-700 text-white font-medium px-6 py-3 rounded-lg shadow transition-all disabled:bg-purple-400 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 001.553.832l3-2a1 1 0 000-1.664l-3-2z" />
              </svg>
              {project.activeMeeting ? "Join Meeting" : "Start Meeting"}
            </button>

            <Link
              href={`/user/projects/${projectId}/tasks`}
              onClick={handleAddTaskClick}
              className="bg-green-600 hover:bg-green-700 text-white font-medium px-6 py-3 rounded-lg shadow transition-all"
            >
              📋 View Tasks
            </Link>

            <Link
              href="/user/dashboard"
              className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium px-6 py-3 rounded-lg shadow transition-all"
            >
              ⬅ Back to Dashboard
            </Link>
          </div>
        </motion.div>
      </div>
    </UserLayout>
  );
}
