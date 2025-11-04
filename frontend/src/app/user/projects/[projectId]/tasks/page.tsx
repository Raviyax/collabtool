"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import UserLayout from "@/components/layout/UserLayout";
import { useTasks } from "@/hooks/useTasks";
import { useProjects } from "@/hooks/useProjects";
import { Task } from "@/types";
import { normalizeStatus } from "@/utils/helpers";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Breadcrumb from "@/components/common/Breadcrumb";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import ErrorMessage from "@/components/common/ErrorMessage";
import EmptyState from "@/components/common/EmptyState";
import TaskTable from "@/components/tasks/TaskTable";

export default function ProjectTasksPage() {
  const { projectId } = useParams();
  const router = useRouter();
  const { tasks, loading, error, fetchTasksByProject } = useTasks();
  const { fetchProjectsByUser } = useProjects();
  const [projectTasks, setProjectTasks] = useState<Task[]>([]);
  const [projectName, setProjectName] = useState("Project");

  useEffect(() => {
    const loadData = async () => {
      if (!projectId) return;

      const projectIdStr = Array.isArray(projectId) ? projectId[0] : projectId;
      
      // Fetch project name
      const projects = await fetchProjectsByUser();
      const project = projects.find(p => p.projectId === projectIdStr);
      if (project) {
        const truncated = project.name.length > 30 ? project.name.substring(0, 30) + "..." : project.name;
        setProjectName(truncated);
      }

      // Fetch tasks
      const data = await fetchTasksByProject(projectIdStr);
      if (!data) return;

      const uniqueTasks: Task[] = Array.from(
        new Map(
          data.map(t => [
            t.taskId,
            {
              ...t,
              status: normalizeStatus(t.status),
            } as Task,
          ])
        ).values()
      );

      setProjectTasks(uniqueTasks);
    };

    loadData();
  }, [projectId]);

  const handleAddTask = () => {
    router.push(`/user/projects/${projectId}/add-task`);
  };

  return (
    <UserLayout>
      <div className="p-6">
        <div className="max-w-7xl mx-auto">
          <Breadcrumb items={[
            { label: "Projects", href: "/user/projects" },
            { label: projectName, href: `/user/projects/${projectId}` },
            { label: "Tasks" }
          ]} />

          <Card className="p-6 mb-6">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h1 className="text-2xl font-semibold text-[#172b4d] mb-2">Project Tasks</h1>
                <p className="text-[#5e6c84]">Manage and track all tasks for this project</p>
              </div>
              <Button onClick={handleAddTask}>Create task</Button>
            </div>
          </Card>

          {error && <ErrorMessage message={error} />}

          {loading ? (
            <Card>
              <LoadingSpinner message="Loading tasks..." />
            </Card>
          ) : projectTasks.length === 0 ? (
            <Card>
              <EmptyState
                message="No tasks found for this project"
                action={
                  <Button onClick={handleAddTask}>Create your first task</Button>
                }
              />
            </Card>
          ) : (
            <Card>
              <TaskTable tasks={projectTasks} />
            </Card>
          )}
        </div>
      </div>
    </UserLayout>
  );
}
