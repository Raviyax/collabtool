import { Task, TaskStatus } from "@/types";
import Badge from "@/components/ui/Badge";

interface TaskTableProps {
  tasks: Task[];
}

const getStatusBadge = (status: TaskStatus): { label: string; variant: "default" | "info" | "success" } => {
  const statusMap: Record<TaskStatus, { label: string; variant: "default" | "info" | "success" }> = {
    Pending: { label: "To Do", variant: "default" },
    InProgress: { label: "In Progress", variant: "info" },
    Completed: { label: "Done", variant: "success" },
  };
  return statusMap[status];
};

export default function TaskTable({ tasks }: TaskTableProps) {
  return (
    <div className="overflow-hidden">
      <table className="w-full">
        <thead className="bg-[#f4f5f7] border-b border-[#dfe1e6]">
          <tr>
            <th className="text-left px-4 py-3 text-xs font-semibold text-[#5e6c84] uppercase">Task</th>
            <th className="text-left px-4 py-3 text-xs font-semibold text-[#5e6c84] uppercase">Assignee</th>
            <th className="text-left px-4 py-3 text-xs font-semibold text-[#5e6c84] uppercase">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#dfe1e6]">
          {tasks.map((task) => {
            const statusBadge = getStatusBadge(task.status);
            return (
              <tr key={task.taskId} className="hover:bg-[#f4f5f7] transition">
                <td className="px-4 py-3">
                  <div className="font-medium text-[#172b4d] text-sm">{task.title}</div>
                  <div className="text-xs text-[#5e6c84] mt-1">{task.description || "No description"}</div>
                </td>
                <td className="px-4 py-3 text-sm text-[#42526e]">{task.assignee}</td>
                <td className="px-4 py-3">
                  <Badge variant={statusBadge.variant}>{statusBadge.label}</Badge>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
