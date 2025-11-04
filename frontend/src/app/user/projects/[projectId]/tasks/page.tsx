"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import UserLayout from "@/components/layout/UserLayout";
import { useTasks } from "@/hooks/useTasks";
import { Task } from "@/types";
import { normalizeStatus } from "@/utils/helpers";
import Card, { CardHeader } from "@/components/ui/Card";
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
  const [projectTasks, setProjectTasks] = useState<Task[]>([]);

  useEffect(() => {
    const loadTasks = async () => {
      if (!projectId) return;

      const projectIdStr = Array.isArray(projectId) ? projectId[0] : projectId;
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

    loadTasks();
  }, [projectId]);

  const handleAddTask = () => {
    router.push(`/user/projects/${projectId}/add-task`);
  };

  return (
    <UserLayout>
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <Breadcrumb items={[
            { label: "Projects", href: "/user/projects" },
            { label: "Project", href: `/user/projects/${projectId}` },
            { label: "Tasks" }
          ]} />

          <Card className="p-6 mb-6">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h1 className="text-2xl font-semibold text-gray-900 mb-2">Project Tasks</h1>
                <p className="text-gray-600">Manage and track all tasks for this project</p>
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
