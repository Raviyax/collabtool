using TaskService.Models;
using TaskService.DTOs;

namespace TaskService.Services
{
    public interface IProjectService
    {
        Task<IEnumerable<Project>> GetAllProjectsAsync();

        Task<Project?> GetProjectByIdAsync(string projectId); 

        Task<Project> CreateProjectAsync(ProjectCreateDto projectDto);

        Task<Project?> UpdateProjectAsync(string projectId, ProjectUpdateDto projectDto);

        Task<bool> DeleteProjectAsync(string projectId);
    }
}
