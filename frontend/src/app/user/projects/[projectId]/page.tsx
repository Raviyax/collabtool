"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import UserLayout from "@/components/layout/UserLayout";
import { useProjects, Project } from "@/hooks/useProjects";
import api from "@/lib/api";
import { getToken } from "@/lib/auth";

interface MemberDetail {
  userId: string;
  username: string;
  fullName: string;
  email: string;
}

export default function ProjectViewPage() {
  const { projectId } = useParams();
  const router = useRouter();
  const { fetchProjectsByUser, startOrJoinMeeting, endMeeting, loading } = useProjects();
  const [project, setProject] = useState<Project | null>(null);
  const [memberDetails, setMemberDetails] = useState<MemberDetail[]>([]);
  const [creatorName, setCreatorName] = useState<string>("");
  const [meetingStarterName, setMeetingStarterName] = useState<string>("");
  const [error, setError] = useState("");
  const [isMeetingLoading, setIsMeetingLoading] = useState(false);
  const [isEndingMeeting, setIsEndingMeeting] = useState(false);

  useEffect(() => {
    let mounted = true;

    const loadProject = async () => {
      if (!projectId) return;

      try {
        const allProjects = (await fetchProjectsByUser()) || [];
        const foundProject = allProjects.find((p) => p.projectId === projectId);

        if (!foundProject) {
          if (mounted) setError("Project not found");
          return;
        }

        if (mounted) setProject(foundProject);

        // Fetch member details including creator and meeting starter
        const memberIds = foundProject.members.map((m) => 
          typeof m === "string" ? m : m.userId
        ).filter(Boolean);

        const meetingStarterId = foundProject.activeMeeting && typeof foundProject.activeMeeting === 'object' && 'startedBy' in foundProject.activeMeeting 
          ? (foundProject.activeMeeting as any).startedBy 
          : undefined;

        const allUserIds = [...new Set([...memberIds, foundProject.createdBy, meetingStarterId].filter(Boolean))];

        if (allUserIds.length > 0) {
          const token = getToken();
          const response = await api.post<MemberDetail[]>(
            "/profile/by-ids",
            allUserIds,
            { headers: { Authorization: `Bearer ${token}` } }
          );
          if (mounted) {
            setMemberDetails(response.data);
            const creator = response.data.find(u => u.userId === foundProject.createdBy);
            setCreatorName(creator?.fullName || creator?.username || foundProject.createdBy);
            
            if (meetingStarterId) {
              const starter = response.data.find(u => u.userId === meetingStarterId);
              setMeetingStarterName(starter?.fullName || starter?.username || "");
            }
          }
        }
      } catch (err) {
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

  const handleEndMeeting = async () => {
    if (!project) return;

    setIsEndingMeeting(true);
    const toastId = toast.loading("Ending meeting...");

    try {
      const success = await endMeeting(project.projectId);
      if (success) {
        toast.success("Meeting ended successfully!", { id: toastId });
        window.location.reload();
      } else {
        throw new Error("Failed to end meeting.");
      }
    } catch (err) {
      toast.error("Could not end the meeting.", { id: toastId });
      console.error(err);
    } finally {
      setIsEndingMeeting(false);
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
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          {/* Breadcrumb */}
          <div className="mb-4 text-sm text-gray-600">
            <Link href="/user/dashboard" className="hover:text-blue-600">Projects</Link>
            <span className="mx-2">/</span>
            <span className="text-gray-900 font-medium">{project.name}</span>
          </div>

          {/* Header */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h1 className="text-2xl font-semibold text-gray-900 mb-2">{project.name}</h1>
                <p className="text-gray-600">{project.description || "No description"}</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleStartOrJoinMeeting}
                  disabled={isMeetingLoading}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm font-medium disabled:opacity-50"
                >
                  {project.activeMeeting ? "Join Meeting" : "Start Meeting"}
                </button>
                {project.activeMeeting && (
                  <button
                    onClick={handleEndMeeting}
                    disabled={isEndingMeeting}
                    className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded text-sm font-medium disabled:opacity-50"
                  >
                    End Meeting
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Quick Actions */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
                <div className="flex gap-3">
                  <Link
                    href={`/user/projects/${projectId}/tasks`}
                    onClick={handleAddTaskClick}
                    className="flex items-center gap-2 bg-gray-50 hover:bg-gray-100 border border-gray-200 px-4 py-2 rounded text-sm font-medium text-gray-700"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                    View Tasks
                  </Link>
                </div>
              </div>

              {/* Project Details */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Details</h2>
                <dl className="space-y-3">
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Project Key</dt>
                    <dd className="text-sm text-gray-900 mt-1">{project.projectId.substring(0, 8).toUpperCase()}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Created By</dt>
                    <dd className="text-sm text-gray-900 mt-1">{creatorName || "Loading..."}</dd>
                  </div>
                  {project.activeMeeting && (
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Active Meeting</dt>
                      <dd className="text-sm text-gray-900 mt-1">
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                          <span>In Progress</span>
                        </div>
                        {meetingStarterName && (
                          <p className="text-xs text-gray-500 mt-1">Started by {meetingStarterName}</p>
                        )}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Team Members */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Team</h2>
                <div className="space-y-3">
                  {memberDetails.length > 0 ? (
                    memberDetails.map((member) => (
                      <div key={member.userId} className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-medium">
                          {member.fullName?.[0]?.toUpperCase() || member.username[0]?.toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {member.fullName || member.username}
                          </p>
                          <p className="text-xs text-gray-500 truncate">{member.email}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500">No members</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </UserLayout>
  );
}
