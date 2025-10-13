using TaskService.Models;
using TaskService.DTOs;

namespace TaskService.Services
{
    public interface ITaskService
    {
        Task<IEnumerable<Task>> GetAllTasksAsync();

        Task<Task?> GetTaskByIdAsync(string taskId); 

        Task<Task> CreateTaskAsync(TaskCreateDto taskDto);

        Task<Task?> UpdateTaskAsync(string taskId, TaskUpdateDto taskDto);

        Task<bool> DeleteTaskAsync(string taskId);
    }
}
