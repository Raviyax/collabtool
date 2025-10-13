using TaskService.Models;

namespace TaskService.Dtos
{
    public class CreateTaskRequest
    {
        public string ProjectId { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Assignee { get; set; } = string.Empty;
    }
}