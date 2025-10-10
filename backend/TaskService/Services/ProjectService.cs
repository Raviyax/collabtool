//using Amazon.DynamoDBv2;
//using Amazon.DynamoDBv2.DataModel;
using TaskService.Models;
using TaskService.DTOs;

namespace TaskService.Services
{
    public class ProjectService : IProjectService
    {
     //   private readonly IDynamoDBContext _context;

     //   public ProjectService(IAmazonDynamoDB dynamoDb)
     //    {
     //       _context = new DynamoDBContext(dynamoDb);
     //   }

        public async Task<IEnumerable<Project>> GetAllProjectsAsync()
        {
            var conditions = new List<ScanCondition>();
            return await _context.ScanAsync<Project>(conditions).GetRemainingAsync();
        }

        public async Task<Project?> GetProjectByIdAsync(int id)
        {
            return await _context.LoadAsync<Project>(id);
        }

        public async Task<Project> CreateProjectAsync(ProjectCreateDto projectDto)
        {
            var project = new Project
            {
                Id = new Random().Next(1, int.MaxValue), // generate unique ID
                Name = projectDto.Name,
                Description = projectDto.Description ?? string.Empty,
                OwnerId = projectDto.OwnerId,
                CreatedAt = DateTime.UtcNow
            };

            await _context.SaveAsync(project);
            return project;
        }

        public async Task<Project?> UpdateProjectAsync(int id, ProjectUpdateDto projectDto)
        {
            var existingProject = await _context.LoadAsync<Project>(id);
            if (existingProject == null)
            {
                return null;
            }

            existingProject.Name = projectDto.Name ?? existingProject.Name;
            existingProject.Description = projectDto.Description ?? existingProject.Description;

            await _context.SaveAsync(existingProject);
            return existingProject;
        }

        public async Task<bool> DeleteProjectAsync(int id)
        {
            var existingProject = await _context.LoadAsync<Project>(id);
            if (existingProject == null)
            {
                return false;
            }

            await _context.DeleteAsync(existingProject);
            return true;
        }
    }
}
